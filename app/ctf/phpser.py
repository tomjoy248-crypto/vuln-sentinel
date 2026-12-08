"""极简 PHP 序列化解析器，只服务于靶场里的「反序列化 / 对象注入」关。

支持 ``N`` ``b`` ``i`` ``d`` ``s`` ``a`` ``O`` 七种 token——真实 payload 里
出现的就这几种。字符串严格按声明的字节长度切片，长度写错就报错，
这本身也是玩家要踩的一个点（``s:19:`` 里的 19 必须精确）。

解析结果里，对象用 :class:`PhpObject` 表示（类名 + 属性字典），数组用 dict。
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


class PhpSerializationError(ValueError):
    """payload 语法错误。报错文本会回显给玩家，所以要写清楚位置。"""


@dataclass
class PhpObject:
    """反序列化出来的对象：类名 + 属性。"""

    name: str
    props: dict[str, Any] = field(default_factory=dict)

    def get(self, key: str, default: Any = None) -> Any:
        return self.props.get(key, default)


def parse(raw: str) -> Any:
    text = (raw or "").strip()
    if not text:
        raise PhpSerializationError("payload 为空")
    value, pos = _value(text, 0)
    if pos != len(text):
        rest = text[pos : pos + 24]
        raise PhpSerializationError(
            f"第 {pos} 个字符后解析已结束，但还剩 {len(text) - pos} 个字符：{rest!r}"
        )
    return value


def _value(raw: str, pos: int) -> tuple[Any, int]:
    if pos >= len(raw):
        raise PhpSerializationError("payload 意外结束（检查末尾有没有漏掉分号或右花括号）")

    tag = raw[pos]

    if tag == "N":
        return None, _expect(raw, pos + 1, ";")

    if tag in "bi":
        pos = _expect(raw, pos + 1, ":")
        body, pos = _until(raw, pos, ";")
        if tag == "b":
            return body not in ("0", ""), pos
        try:
            return int(body), pos
        except ValueError as exc:
            raise PhpSerializationError(f"整数非法：{body!r}") from exc

    if tag == "d":
        pos = _expect(raw, pos + 1, ":")
        body, pos = _until(raw, pos, ";")
        try:
            return float(body), pos
        except ValueError as exc:
            raise PhpSerializationError(f"浮点数非法：{body!r}") from exc

    if tag == "s":
        pos = _expect(raw, pos + 1, ":")
        length_txt, pos = _until(raw, pos, ":")
        payload, pos = _read_body(raw, pos, length_txt)
        return payload, _expect(raw, pos, ";")

    if tag == "a":
        pos = _expect(raw, pos + 1, ":")
        count_txt, pos = _until(raw, pos, ":")
        pos = _expect(raw, pos, "{")
        return _read_pairs(raw, pos, count_txt)

    if tag == "O":
        pos = _expect(raw, pos + 1, ":")
        name_len_txt, pos = _until(raw, pos, ":")
        pos = _expect(raw, pos, '"')
        name, pos = _read_raw(raw, pos, name_len_txt)
        pos = _expect(raw, pos, '"')
        pos = _expect(raw, pos, ":")
        count_txt, pos = _until(raw, pos, ":")
        pos = _expect(raw, pos, "{")
        props, pos = _read_pairs(raw, pos, count_txt)
        return PhpObject(name=str(name), props=props), pos

    raise PhpSerializationError(
        f"不认识的类型标记 {tag!r}（支持 N / b / i / d / s / a / O）"
    )


def _read_pairs(raw: str, pos: int, count_txt: str) -> tuple[dict[Any, Any], int]:
    try:
        count = int(count_txt)
    except ValueError as exc:
        raise PhpSerializationError(f"元素个数不是数字：{count_txt!r}") from exc

    items: dict[Any, Any] = {}
    for index in range(count):
        try:
            key, pos = _value(raw, pos)
            value, pos = _value(raw, pos)
        except PhpSerializationError as exc:
            raise PhpSerializationError(f"第 {index + 1} 个元素解析失败：{exc}") from exc
        items[key] = value
    return items, _expect(raw, pos, "}")


def _read_raw(raw: str, pos: int, length_txt: str) -> tuple[str, int]:
    try:
        length = int(length_txt)
    except ValueError as exc:
        raise PhpSerializationError(f"长度不是数字：{length_txt!r}") from exc
    if length < 0:
        raise PhpSerializationError(f"长度不能为负：{length}")
    chunk = raw[pos : pos + length]
    if len(chunk) < length:
        raise PhpSerializationError(
            f"声明长度 {length}，但实际只剩 {len(chunk)} 个字符（s:N 里的 N 必须精确）"
        )
    return chunk, pos + length


def _read_body(raw: str, pos: int, length_txt: str) -> tuple[str, int]:
    pos = _expect(raw, pos, '"')
    try:
        length = int(length_txt)
    except ValueError as exc:
        raise PhpSerializationError(f"长度不是数字：{length_txt!r}") from exc
    end = pos + length
    if end < len(raw) and raw[end] != '"':
        close = raw.find('"', pos)
        actual = (close - pos) if close >= 0 else None
        detail = f"到下一个引号为止有 {actual} 个字符" if actual is not None else "找不到结束引号"
        raise PhpSerializationError(
            f"s:{length_txt} 声明了 {length} 个字符，但{detail}——长度必须精确"
        )
    chunk, pos = _read_raw(raw, pos, length_txt)
    return chunk, _expect(raw, pos, '"')


def _expect(raw: str, pos: int, char: str) -> int:
    if pos >= len(raw):
        raise PhpSerializationError(f"缺少分隔符 {char!r}（payload 提前结束了）")
    if raw[pos] != char:
        raise PhpSerializationError(
            f"第 {pos} 个字符应为 {char!r}，实际是 {raw[pos]!r}"
        )
    return pos + 1


def _until(raw: str, pos: int, char: str) -> tuple[str, int]:
    idx = raw.find(char, pos)
    if idx < 0:
        raise PhpSerializationError(f"找不到分隔符 {char!r}")
    return raw[pos:idx], idx + 1

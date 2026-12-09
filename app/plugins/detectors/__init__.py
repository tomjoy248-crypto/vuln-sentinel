"""漏洞检测插件集合。"""

from __future__ import annotations

from app.plugins.detectors.auth_token import JWTSecurityDetector
from app.plugins.detectors.body_injection import BodyInjectionDetector
from app.plugins.detectors.logic_flaws import (
    MassAssignmentDetector,
    PriceTamperingDetector,
    ResetTokenLeakDetector,
)
from app.plugins.detectors.business import (
    APIAuthMissingDetector,
    AuthWeaknessDetector,
    BruteforceProtectionDetector,
    ClickjackingDetector,
    SensitiveConfigExposureDetector,
)
from app.plugins.detectors.modern_web import (
    GraphQLSecurityDetector,
    HostHeaderInjectionDetector,
    NoSQLInjectionDetector,
)
from app.plugins.detectors.protocol import (
    PrototypePollutionDetector,
    RequestSmugglingDetector,
    WebSocketSecurityDetector,
)
from app.plugins.detectors.src_adapter import (
    BrokenAccessControlDetector,
    CommandInjectionDetector,
    CSRFDetector,
    DeserializationDetector,
    FileUploadDetector,
    IDORDetector,
    InfoLeakDetector,
    LogicBypassDetector,
    OpenRedirectDetector,
    OutdatedComponentDetector,
    PathTraversalDetector,
    ReflectedXSSDetector,
    SensitivePathDetectorPlugin,
    SQLiDetector,
    SSTIDetector,
    SSRFDetector,
    XXEDetector,
)

__all__ = [
    "BodyInjectionDetector",
    "SQLiDetector",
    "SSTIDetector",
    "ReflectedXSSDetector",
    "InfoLeakDetector",
    "CSRFDetector",
    "SensitivePathDetectorPlugin",
    "AuthWeaknessDetector",
    "BruteforceProtectionDetector",
    "APIAuthMissingDetector",
    "SensitiveConfigExposureDetector",
    "ClickjackingDetector",
    "OutdatedComponentDetector",
    "BrokenAccessControlDetector",
    "SSRFDetector",
    "IDORDetector",
    "FileUploadDetector",
    "LogicBypassDetector",
    "OpenRedirectDetector",
    "XXEDetector",
    "CommandInjectionDetector",
    "PathTraversalDetector",
    "DeserializationDetector",
    "JWTSecurityDetector",
    "GraphQLSecurityDetector",
    "HostHeaderInjectionDetector",
    "NoSQLInjectionDetector",
    "WebSocketSecurityDetector",
    "RequestSmugglingDetector",
    "PrototypePollutionDetector",
    "MassAssignmentDetector",
    "PriceTamperingDetector",
    "ResetTokenLeakDetector",
]

from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework_simplejwt.tokens import RefreshToken

EPOCH_CLAIM = "epoch"


def tokens_for(user) -> dict:
    """Access + refresh pair carrying the user's session epoch and role."""
    refresh = RefreshToken.for_user(user)
    refresh[EPOCH_CLAIM] = user.session_epoch
    refresh["role"] = user.role
    return {"access": str(refresh.access_token), "refresh": str(refresh)}


class EpochJWTAuthentication(JWTAuthentication):
    """JWT auth that also rejects tokens issued before the user's sessions were ended, and users who
    may not sign in any more (deactivated, coach account expired, athlete removed)."""

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if validated_token.get(EPOCH_CLAIM) != user.session_epoch:
            raise AuthenticationFailed("Session ended. Sign in again.", code="session_ended")
        reason = user.sign_in_block_reason()
        if reason:
            raise AuthenticationFailed("Account is not active.", code=reason)
        return user

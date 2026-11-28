"""Serializers of the identity: the user the client shows and the credentials it sends to log in."""
from django.contrib.auth import authenticate, get_user_model
from rest_framework import serializers


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = get_user_model()
        fields = ["id", "username", "first_name", "last_name", "email", "is_staff"]
        read_only_fields = fields


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(error_messages={"blank": "Escribe tu usuario.", "required": "Escribe tu usuario."})
    password = serializers.CharField(
        trim_whitespace=False,
        write_only=True,
        error_messages={"blank": "Escribe tu contraseña.", "required": "Escribe tu contraseña."},
    )

    def validate(self, attrs):
        # Django's authentication system decides: the same rules as the admin (active user, hashed password).
        user = authenticate(request=self.context.get("request"), username=attrs["username"], password=attrs["password"])
        if user is None:
            raise serializers.ValidationError({"detail": "Usuario o contraseña incorrectos."}, code="authorization")
        attrs["user"] = user
        return attrs

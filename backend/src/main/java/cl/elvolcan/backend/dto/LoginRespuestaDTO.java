package cl.elvolcan.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Respuesta de inicio de sesión o renovación de token")
public record LoginRespuestaDTO(
    @Schema(description = "Token JWT para la cabecera Authorization")
    String token,
    @Schema(example = "Bearer")
    String tipo,
    Long id,
    String nombre,
    String email,
    String telefono,
    @Schema(example = "cliente", allowableValues = {"admin", "cliente"})
    String rol
) {}

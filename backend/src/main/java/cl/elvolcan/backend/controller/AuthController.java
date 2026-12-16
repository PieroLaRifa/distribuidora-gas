package cl.elvolcan.backend.controller;

import cl.elvolcan.backend.config.OpenApiConfig;
import cl.elvolcan.backend.dto.LoginRequestDTO;
import cl.elvolcan.backend.dto.LoginRespuestaDTO;
import cl.elvolcan.backend.dto.UsuarioRespuestaDTO;
import cl.elvolcan.backend.entity.Usuario;
import cl.elvolcan.backend.exception.RecursoNoEncontradoException;
import cl.elvolcan.backend.mapper.UsuarioMapper;
import cl.elvolcan.backend.repository.UsuarioRepository;
import cl.elvolcan.backend.service.JwtService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.Locale;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticación", description = "Inicio de sesión, renovación de token JWT y usuario actual")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UsuarioRepository usuarioRepository;
    private final JwtService jwtService;

    public AuthController(
        AuthenticationManager authenticationManager,
        UsuarioRepository usuarioRepository,
        JwtService jwtService
    ) {
        this.authenticationManager = authenticationManager;
        this.usuarioRepository = usuarioRepository;
        this.jwtService = jwtService;
    }

    @Operation(
        summary = "Iniciar sesión",
        description = "Valida correo y contraseña y devuelve un token JWT con el rol del usuario."
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Credenciales correctas, se entrega el token"),
        @ApiResponse(responseCode = "400", description = "Datos inválidos"),
        @ApiResponse(responseCode = "401", description = "Correo o contraseña incorrectos")
    })
    @PostMapping("/login")
    public ResponseEntity<LoginRespuestaDTO> login(
        @Valid @RequestBody LoginRequestDTO datos
    ) {
        String email = datos.email().trim().toLowerCase(Locale.ROOT);

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(email, datos.password())
        );

        return ResponseEntity.ok(respuestaConToken(buscarUsuario(email)));
    }

    @Operation(
        summary = "Renovar token",
        description = "Entrega un nuevo token JWT a partir de uno vigente, extendiendo la sesión.",
        security = @SecurityRequirement(name = OpenApiConfig.ESQUEMA_JWT)
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Token renovado"),
        @ApiResponse(responseCode = "401", description = "Token ausente, inválido o vencido")
    })
    @PostMapping("/refresh")
    public ResponseEntity<LoginRespuestaDTO> refresh(Authentication authentication) {
        return ResponseEntity.ok(respuestaConToken(buscarUsuario(authentication.getName())));
    }

    @Operation(
        summary = "Usuario actual",
        description = "Devuelve los datos del usuario dueño del token.",
        security = @SecurityRequirement(name = OpenApiConfig.ESQUEMA_JWT)
    )
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Usuario autenticado"),
        @ApiResponse(responseCode = "401", description = "Token ausente, inválido o vencido")
    })
    @GetMapping("/me")
    public ResponseEntity<UsuarioRespuestaDTO> me(Authentication authentication) {
        return ResponseEntity.ok(UsuarioMapper.toDTO(buscarUsuario(authentication.getName())));
    }

    private Usuario buscarUsuario(String email) {
        return usuarioRepository.findByEmail(email)
            .orElseThrow(() -> new RecursoNoEncontradoException("Usuario no encontrado"));
    }

    private LoginRespuestaDTO respuestaConToken(Usuario usuario) {
        return new LoginRespuestaDTO(
            jwtService.generarToken(usuario),
            "Bearer",
            usuario.getId(),
            usuario.getNombre(),
            usuario.getEmail(),
            usuario.getTelefono(),
            usuario.getRol().name().toLowerCase(Locale.ROOT)
        );
    }
}

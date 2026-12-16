package cl.elvolcan.backend.config;

import cl.elvolcan.backend.entity.Categoria;
import cl.elvolcan.backend.entity.Producto;
import cl.elvolcan.backend.entity.Usuario;
import cl.elvolcan.backend.enums.Rol;
import cl.elvolcan.backend.repository.CategoriaRepository;
import cl.elvolcan.backend.repository.ProductoRepository;
import cl.elvolcan.backend.repository.UsuarioRepository;
import java.math.BigDecimal;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Carga los datos iniciales (usuarios de prueba, categorías y productos)
 * la primera vez que se levanta el backend con la base de datos vacía.
 * Se puede desactivar con app.seed.enabled=false.
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true", matchIfMissing = true)
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UsuarioRepository usuarioRepository;
    private final CategoriaRepository categoriaRepository;
    private final ProductoRepository productoRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
        UsuarioRepository usuarioRepository,
        CategoriaRepository categoriaRepository,
        ProductoRepository productoRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.usuarioRepository = usuarioRepository;
        this.categoriaRepository = categoriaRepository;
        this.productoRepository = productoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        crearUsuarioSiNoExiste("Administrador", "admin@gas.cl", "admin123", "+56 9 1111 1111", Rol.ADMIN);
        crearUsuarioSiNoExiste("Cliente Demo", "cliente@gas.cl", "cliente123", "+56 9 2222 2222", Rol.CLIENTE);

        if (categoriaRepository.count() > 0) {
            return;
        }

        Categoria normales = crearCategoria("Cilindros Normales", "Cilindros de gas licuado tradicionales.");
        Categoria cataliticos = crearCategoria("Cilindros Catalíticos", "Cilindros para estufas catalíticas, combustión limpia.");
        Categoria accesorios = crearCategoria("Accesorios", "Reguladores, mangueras y repuestos seguros.");

        crearProducto("Cilindro Normal 5 kg", normales, 14500, 40, "Gas+5kg", "Ideal para estufas pequeñas y uso ocasional.", true);
        crearProducto("Cilindro Normal 11 kg", normales, 21500, 60, "Gas+11kg", "El formato más usado en hogares chilenos.", true);
        crearProducto("Cilindro Normal 15 kg", normales, 29000, 35, "Gas+15kg", "Mayor autonomía para cocina y calefón.", false);
        crearProducto("Cilindro Normal 45 kg", normales, 84000, 12, "Gas+45kg", "Formato industrial para negocios y edificios.", false);
        crearProducto("Cilindro Catalítico 5 kg", cataliticos, 15500, 30, "Catalitico+5kg", "Para estufas catalíticas pequeñas.", false);
        crearProducto("Cilindro Catalítico 11 kg", cataliticos, 22900, 45, "Catalitico+11kg", "Combustión más limpia para calefacción.", true);
        crearProducto("Cilindro Catalítico 15 kg", cataliticos, 30500, 25, "Catalitico+15kg", "Gran rendimiento para temporada de invierno.", false);
        crearProducto("Cilindro Catalítico 45 kg", cataliticos, 88000, 8, "Catalitico+45kg", "Uso comercial con sistema catalítico.", false);
        crearProducto("Regulador de Gas Estándar", accesorios, 6990, 80, "Regulador", "Regulador de presión compatible con cilindros domésticos.", true);
        crearProducto("Manguera de Gas 1,5 m", accesorios, 4500, 100, "Manguera", "Manguera flexible certificada con abrazaderas.", false);

        log.info("Datos iniciales cargados: 3 categorías y 10 productos.");
    }

    private void crearUsuarioSiNoExiste(String nombre, String email, String password, String telefono, Rol rol) {
        if (usuarioRepository.existsByEmail(email)) {
            return;
        }
        Usuario usuario = new Usuario();
        usuario.setNombre(nombre);
        usuario.setEmail(email);
        usuario.setPassword(passwordEncoder.encode(password));
        usuario.setTelefono(telefono);
        usuario.setRol(rol);
        usuarioRepository.save(usuario);
        log.info("Usuario inicial creado: {} ({})", email, rol);
    }

    private Categoria crearCategoria(String nombre, String descripcion) {
        Categoria categoria = new Categoria();
        categoria.setNombre(nombre);
        categoria.setDescripcion(descripcion);
        return categoriaRepository.save(categoria);
    }

    private void crearProducto(
        String nombre, Categoria categoria, long precio, int stock,
        String textoImagen, String descripcion, boolean destacado
    ) {
        Producto producto = new Producto();
        producto.setNombre(nombre);
        producto.setCategoria(categoria);
        producto.setPrecio(BigDecimal.valueOf(precio));
        producto.setStock(stock);
        producto.setImagen("https://placehold.co/400x300?text=" + textoImagen);
        producto.setDescripcion(descripcion);
        producto.setDestacado(destacado);
        productoRepository.save(producto);
    }
}

package cl.elvolcan.backend;

import static org.hamcrest.Matchers.greaterThan;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Pruebas de integración de la API REST contra una base H2 en memoria:
 * autenticación JWT, permisos por rol y CRUD de categorías y productos.
 */
@SpringBootTest
@AutoConfigureMockMvc
class ApiIntegrationTests {

    @Autowired
    private MockMvc mvc;

    private String loginToken(String email, String password) throws Exception {
        String body = mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"))
            .andExpect(status().isOk())
            .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    @Test
    void catalogoEsPublicoYTieneDatosIniciales() throws Exception {
        mvc.perform(get("/api/productos"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()", greaterThan(0)));
        mvc.perform(get("/api/categorias"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()", greaterThan(0)));
    }

    @Test
    void swaggerEstaDisponibleSinToken() throws Exception {
        mvc.perform(get("/v3/api-docs"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.paths['/api/productos']", notNullValue()))
            .andExpect(jsonPath("$.paths['/api/auth/refresh']", notNullValue()));
    }

    @Test
    void loginDevuelveTokenYRol() throws Exception {
        mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@gas.cl\",\"password\":\"admin123\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token", notNullValue()))
            .andExpect(jsonPath("$.rol").value("admin"));
    }

    @Test
    void loginConClaveIncorrectaResponde401() throws Exception {
        mvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"admin@gas.cl\",\"password\":\"mala\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.mensaje").value("Correo o contraseña incorrectos."));
    }

    @Test
    void rutasDeAdminRequierenTokenYRol() throws Exception {
        mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());

        String tokenCliente = loginToken("cliente@gas.cl", "cliente123");
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenCliente))
            .andExpect(status().isForbidden());

        String tokenAdmin = loginToken("admin@gas.cl", "admin123");
        mvc.perform(get("/api/usuarios").header("Authorization", "Bearer " + tokenAdmin))
            .andExpect(status().isOk());
    }

    @Test
    void tokenInvalidoResponde401() throws Exception {
        mvc.perform(get("/api/ordenes").header("Authorization", "Bearer token.falso.123"))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void refreshYMeFuncionanConTokenValido() throws Exception {
        String token = loginToken("cliente@gas.cl", "cliente123");

        mvc.perform(post("/api/auth/refresh").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.token", notNullValue()));

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("cliente@gas.cl"));

        mvc.perform(post("/api/auth/refresh")).andExpect(status().isUnauthorized());
    }

    @Test
    void crudCompletoDeCategoriaComoAdmin() throws Exception {
        String auth = "Bearer " + loginToken("admin@gas.cl", "admin123");

        String creada = mvc.perform(post("/api/categorias")
                .header("Authorization", auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Prueba CRUD\",\"descripcion\":\"Temporal\"}"))
            .andExpect(status().isCreated())
            .andReturn().getResponse().getContentAsString();
        Integer id = JsonPath.read(creada, "$.id");

        mvc.perform(put("/api/categorias/" + id)
                .header("Authorization", auth)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Prueba CRUD editada\",\"descripcion\":\"Temporal\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nombre").value("Prueba CRUD editada"));

        mvc.perform(get("/api/categorias/" + id))
            .andExpect(status().isOk());

        mvc.perform(delete("/api/categorias/" + id).header("Authorization", auth))
            .andExpect(status().is2xxSuccessful());

        mvc.perform(get("/api/categorias/" + id))
            .andExpect(status().isNotFound());
    }

    @Test
    void compraValidaDescuentaStock() throws Exception {
        String producto = mvc.perform(get("/api/productos/1"))
            .andReturn().getResponse().getContentAsString();
        Integer stockAntes = JsonPath.read(producto, "$.stock");

        mvc.perform(post("/api/ordenes")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"cliente":{"nombre":"Ana","email":"ana@correo.cl","telefono":"912345678"},
                     "direccion":{"calle":"Av. Siempre Viva 123","comuna":"Santiago"},
                     "items":[{"productId":1,"cantidad":2}]}
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.numeroOrden", notNullValue()));

        mvc.perform(get("/api/productos/1"))
            .andExpect(jsonPath("$.stock").value(stockAntes - 2));
    }
}

-- ============================================================================
-- Datos iniciales (opcional). El backend ya los crea solo al iniciar si la
-- base está vacía; este script sirve para cargarlos manualmente.
-- Usuarios de prueba (contraseñas cifradas con BCrypt):
--   admin@gas.cl   / admin123    (rol ADMIN)
--   cliente@gas.cl / cliente123  (rol CLIENTE)
-- Uso: mysql -u root -p elvolcan < database/02_datos_iniciales.sql
-- ============================================================================
USE elvolcan;

INSERT IGNORE INTO `usuarios` (`id`, `nombre`, `email`, `password`, `telefono`, `rol`, `fecha_registro`) VALUES (1,'Administrador','admin@gas.cl','$2a$10$KQYkFCI8wPryDghvCraLBON.xHtodWXIOlfPh8NWKYh5/tjj4LV5u','+56 9 1111 1111','ADMIN','2026-12-16 00:42:42.318918');
INSERT IGNORE INTO `usuarios` (`id`, `nombre`, `email`, `password`, `telefono`, `rol`, `fecha_registro`) VALUES (2,'Cliente Demo','cliente@gas.cl','$2a$10$bbFQFYIjcab.yQq38tQBzuLhnlpEv4YMus3QPsoX2a9/7mkPMgRj.','+56 9 2222 2222','CLIENTE','2026-12-16 00:42:42.439925');
INSERT IGNORE INTO `categorias` (`id`, `nombre`, `descripcion`) VALUES (1,'Cilindros Normales','Cilindros de gas licuado tradicionales.');
INSERT IGNORE INTO `categorias` (`id`, `nombre`, `descripcion`) VALUES (2,'Cilindros Catalíticos','Cilindros para estufas catalíticas, combustión limpia.');
INSERT IGNORE INTO `categorias` (`id`, `nombre`, `descripcion`) VALUES (3,'Accesorios','Reguladores, mangueras y repuestos seguros.');
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (1,'Cilindro Normal 5 kg','Ideal para estufas pequeñas y uso ocasional.',14500.00,40,'https://placehold.co/400x300?text=Gas+5kg',_binary '',1);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (2,'Cilindro Normal 11 kg','El formato más usado en hogares chilenos.',21500.00,60,'https://placehold.co/400x300?text=Gas+11kg',_binary '',1);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (3,'Cilindro Normal 15 kg','Mayor autonomía para cocina y calefón.',29000.00,35,'https://placehold.co/400x300?text=Gas+15kg',_binary '\0',1);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (4,'Cilindro Normal 45 kg','Formato industrial para negocios y edificios.',84000.00,12,'https://placehold.co/400x300?text=Gas+45kg',_binary '\0',1);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (5,'Cilindro Catalítico 5 kg','Para estufas catalíticas pequeñas.',15500.00,30,'https://placehold.co/400x300?text=Catalitico+5kg',_binary '\0',2);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (6,'Cilindro Catalítico 11 kg','Combustión más limpia para calefacción.',22900.00,45,'https://placehold.co/400x300?text=Catalitico+11kg',_binary '',2);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (7,'Cilindro Catalítico 15 kg','Gran rendimiento para temporada de invierno.',30500.00,25,'https://placehold.co/400x300?text=Catalitico+15kg',_binary '\0',2);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (8,'Cilindro Catalítico 45 kg','Uso comercial con sistema catalítico.',88000.00,8,'https://placehold.co/400x300?text=Catalitico+45kg',_binary '\0',2);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (9,'Regulador de Gas Estándar','Regulador de presión compatible con cilindros domésticos.',6990.00,80,'https://placehold.co/400x300?text=Regulador',_binary '',3);
INSERT IGNORE INTO `productos` (`id`, `nombre`, `descripcion`, `precio`, `stock`, `imagen`, `destacado`, `categoria_id`) VALUES (10,'Manguera de Gas 1,5 m','Manguera flexible certificada con abrazaderas.',4500.00,100,'https://placehold.co/400x300?text=Manguera',_binary '\0',3);

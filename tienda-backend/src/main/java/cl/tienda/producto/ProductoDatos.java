package cl.tienda.producto;

import jakarta.validation.constraints.*;

public record ProductoDatos(
    @NotBlank @Size(max = 100) String nombre,
    @NotNull @Positive Integer precio,
    @NotBlank @Size(max = 160) @Pattern(regexp = "/Imagenes/[a-zA-Z0-9_-]+[.](png|jpg|jpeg|webp)") String imagen
) {}

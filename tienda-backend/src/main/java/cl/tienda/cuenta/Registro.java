package cl.tienda.cuenta;

import jakarta.validation.constraints.*;

public record Registro(
    @NotBlank @Size(min=3,max=100) String nombre,
    @NotBlank @Email @Size(max=150) String correo,
    @NotBlank @Pattern(regexp="[+]?[0-9]{8,15}") String telefono,
    @Pattern(regexp="(?:[a-zA-Z0-9_]{3,15})?") String apodo,
    @NotBlank @Size(min=4,max=40) String usuario,
    @NotBlank @Size(min=8,max=72) @Pattern(regexp="(?s)(?=.*[a-zA-Z])(?=.*[0-9]).*") String clave,
    @NotNull @AssertTrue Boolean terminos
) {}

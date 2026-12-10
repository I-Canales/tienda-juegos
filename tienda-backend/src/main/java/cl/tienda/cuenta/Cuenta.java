package cl.tienda.cuenta;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
public class Cuenta {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String usuario;
    private String correo;
    private String nombre;
    private String telefono;
    private String apodo;
    private String hash;
    private String rol;
}

package cl.tienda.producto;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter @Setter
public class Producto {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    private String nombre;
    private Integer precio;
    private String imagen;
}

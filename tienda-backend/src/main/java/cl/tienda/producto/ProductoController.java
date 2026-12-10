package cl.tienda.producto;

import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {
    private final ProductoService servicio;

    @GetMapping
    public List<Producto> listar() { return servicio.listar(); }

    @GetMapping("/{id}")
    public Producto buscar(@PathVariable int id) { return servicio.buscar(id); }

    @PostMapping @ResponseStatus(HttpStatus.CREATED)
    public Producto crear(@Valid @RequestBody ProductoDatos datos) {
        return servicio.guardar(new Producto(), datos);
    }

    @PutMapping("/{id}")
    public Producto actualizar(@PathVariable int id, @Valid @RequestBody ProductoDatos datos) {
        return servicio.actualizar(id, datos);
    }

    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void eliminar(@PathVariable int id) { servicio.eliminar(id); }
}

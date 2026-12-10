package cl.tienda.producto;

import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
@Transactional
public class ProductoService {
    private final ProductoRepository productos;

    public List<Producto> listar() {
        return productos.findAll(Sort.by("id"));
    }

    public Producto buscar(int id) {
        return productos.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    public Producto guardar(Producto producto, ProductoDatos datos) {
        producto.setNombre(datos.nombre().strip());
        producto.setPrecio(datos.precio());
        producto.setImagen(datos.imagen());
        return productos.save(producto);
    }

    public Producto actualizar(int id, ProductoDatos datos) {
        return guardar(buscar(id), datos);
    }

    public void eliminar(int id) {
        productos.delete(buscar(id));
    }
}

package cl.tienda.cuenta;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CuentaRepository extends JpaRepository<Cuenta, Integer> {
    Optional<Cuenta> findByUsuario(String usuario);
    boolean existsByUsuarioOrCorreo(String usuario, String correo);
}

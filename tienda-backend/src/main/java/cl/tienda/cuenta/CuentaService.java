package cl.tienda.cuenta;

import java.util.Locale;
import java.nio.charset.StandardCharsets;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class CuentaService implements UserDetailsService {
    private final CuentaRepository cuentas;
    private final PasswordEncoder encoder;

    public void registrar(Registro datos) {
        String usuario = normalizar(datos.usuario());
        String correo = normalizar(datos.correo());
        if (usuario.length() < 4 || datos.nombre().strip().length() < 3 ||
                datos.clave().getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (usuario.equals("admin") || cuentas.existsByUsuarioOrCorreo(usuario, correo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
        Cuenta cuenta = new Cuenta();
        cuenta.setUsuario(usuario);
        cuenta.setCorreo(correo);
        cuenta.setNombre(datos.nombre().strip());
        cuenta.setTelefono(datos.telefono());
        cuenta.setApodo(datos.apodo());
        cuenta.setHash(encoder.encode(datos.clave()));
        cuenta.setRol("CLIENTE");
        try {
            cuentas.saveAndFlush(cuenta);
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(HttpStatus.CONFLICT);
        }
    }

    @Override
    public UserDetails loadUserByUsername(String nombre) {
        Cuenta cuenta = cuentas.findByUsuario(normalizar(nombre))
            .orElseThrow(() -> new UsernameNotFoundException("Cuenta desconocida"));
        return User.withUsername(cuenta.getUsuario()).password(cuenta.getHash())
            .roles(cuenta.getRol()).build();
    }

    private String normalizar(String valor) {
        return valor.strip().toLowerCase(Locale.ROOT);
    }
}

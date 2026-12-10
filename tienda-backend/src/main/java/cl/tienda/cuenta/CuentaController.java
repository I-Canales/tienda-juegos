package cl.tienda.cuenta;

import jakarta.validation.Valid;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CuentaController {
    private final CuentaService cuentas;

    @GetMapping("/csrf")
    public Map<String,String> csrf(CsrfToken token) {
        return Map.of("token",token.getToken(), "headerName",token.getHeaderName());
    }

    @PostMapping("/registro") @ResponseStatus(HttpStatus.CREATED)
    public void registrar(@Valid @RequestBody Registro datos) { cuentas.registrar(datos); }

    @GetMapping("/sesion")
    public Map<String,String> sesion(Authentication auth) {
        String rol = auth.getAuthorities().iterator().next().getAuthority().substring(5);
        return Map.of("usuario",auth.getName(),"rol",rol);
    }
}

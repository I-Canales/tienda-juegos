package cl.tienda.config;

import cl.tienda.cuenta.CuentaService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.*;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class Acceso {
    @Bean
    PasswordEncoder encoder() { return new BCryptPasswordEncoder(); }

    @Bean
    SecurityFilterChain filtros(HttpSecurity http, CuentaService cuentas, PasswordEncoder encoder,
            @Value("${TIENDA_ADMIN_CLAVE:}") String claveAdmin) throws Exception {
        UserDetails admin = claveAdmin.isBlank() ? null : User.withUsername("admin")
            .password(encoder.encode(claveAdmin)).roles("ADMIN").build();
        UserDetailsService usuarios = nombre -> {
            if (admin != null && "admin".equals(nombre)) return admin;
            return cuentas.loadUserByUsername(nombre);
        };
        var proveedor = new DaoAuthenticationProvider(usuarios);
        proveedor.setPasswordEncoder(encoder);
        return http.authenticationProvider(proveedor)
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.GET, "/api/csrf", "/api/productos", "/api/productos/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/registro").permitAll()
                .requestMatchers("/api/productos", "/api/productos/**").hasRole("ADMIN")
                .requestMatchers("/api/sesion").authenticated()
                .dispatcherTypeMatchers(jakarta.servlet.DispatcherType.ERROR).permitAll()
                .anyRequest().denyAll())
            .requestCache(c -> c.disable())
            .formLogin(f -> f.loginProcessingUrl("/api/login")
                .successHandler((req,res,auth) -> res.setStatus(204))
                .failureHandler((req,res,ex) -> res.setStatus(401)).permitAll())
            .logout(l -> l.logoutUrl("/api/logout").deleteCookies("JSESSIONID")
                .logoutSuccessHandler((req,res,auth) -> res.setStatus(204)))
            .exceptionHandling(e -> e.authenticationEntryPoint((req,res,ex) -> res.setStatus(401)))
            .build();
    }
}

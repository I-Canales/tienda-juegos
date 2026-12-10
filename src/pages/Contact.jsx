import { useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import { useForm } from "react-hook-form";
import { escribir } from "../api/tienda";
import { aValidate, reglas } from "../utils/validaciones";

function Contact() {
  const [enviado, setEnviado] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      nombre: "",
      correo: "",
      telefono: "",
      apodo: "",
      usuario: "",
      clave: "",
      claveConfirmacion: "",
      terminos: false,
    },
  });

  const onSubmit = async (data) => {
    const registro = {
      nombre: data.nombre.trim(),
      correo: data.correo.trim(),
      telefono: data.telefono.replace(/\s/g, ""),
      apodo: data.apodo.trim(),
      usuario: data.usuario.trim(),
      clave: data.clave,
      terminos: data.terminos,
    };

    try {
      await escribir("post", "/registro", registro);
      setEnviado(true);
      reset();
    } catch (error) {
      const estado = error.response?.status;

      if (estado === 409) {
        setErrorRegistro("El usuario o el correo ya está registrado.");
      } else if (estado === 400) {
        setErrorRegistro("Spring rechazó los datos. Revisa los campos.");
      } else {
        setErrorRegistro("No se pudo completar el registro. Revisa que Spring esté abierto.");
      }
    }
  };

  const campo = (id, etiqueta, opciones) => (
    <Form.Group className="mb-3" controlId={id}>
      <Form.Label className="fw-bold">{etiqueta}</Form.Label>
      <Form.Control
        type={opciones.type || "text"}
        placeholder={opciones.placeholder}
        autoComplete={opciones.autoComplete}
        maxLength={opciones.maxLength}
        isInvalid={Boolean(errors[id])}
        {...register(id, { validate: opciones.validate })}
      />
      <Form.Control.Feedback type="invalid">
        {errors[id]?.message}
      </Form.Control.Feedback>
    </Form.Group>
  );

  return (
    <Container as="main" className="mt-4">
      <h1>Formulario de Registro y Contacto</h1>

      <Form
        noValidate
        className="bg-white border rounded p-4"
        style={{ maxWidth: 400 }}
        onSubmit={(evento) => {
          setEnviado(false);
          setErrorRegistro("");
          handleSubmit(onSubmit)(evento);
        }}
      >
        {campo("nombre", "Nombre", {
          autoComplete: "name",
          maxLength: 100,
          validate: aValidate(reglas.minLargo, 3),
        })}

        {campo("correo", "Correo electrónico", {
          type: "email",
          autoComplete: "email",
          placeholder: "Ej. luna@example.com",
          maxLength: 150,
          validate: aValidate(reglas.correo),
        })}

        {campo("telefono", "Teléfono", {
          type: "tel",
          autoComplete: "tel",
          placeholder: "Ej. 912345678",
          validate: (valor) =>
            /^\+?[0-9]{8,15}$/.test(valor.replace(/\s/g, "")) ||
            "Ingresa un teléfono de 8 a 15 dígitos.",
        })}

        {campo("apodo", "Apodo (opcional)", {
          autoComplete: "nickname",
          maxLength: 15,
          validate: aValidate(reglas.apodo),
        })}

        {campo("usuario", "Usuario", {
          autoComplete: "username",
          placeholder: "Ej. luna_austral",
          maxLength: 40,
          validate: aValidate(reglas.minLargo, 4),
        })}

        {campo("clave", "Contraseña", {
          type: "password",
          autoComplete: "new-password",
          maxLength: 72,
          validate: aValidate(reglas.clave),
        })}

        {campo("claveConfirmacion", "Confirmar contraseña", {
          type: "password",
          autoComplete: "new-password",
          maxLength: 72,
          validate: (valor) =>
            valor === getValues("clave") || "Las contraseñas no coinciden.",
        })}

        <Form.Group className="mb-3" controlId="terminos">
          <Form.Check
            type="checkbox"
            label="Acepto los términos y condiciones"
            isInvalid={Boolean(errors.terminos)}
            feedback={errors.terminos?.message}
            feedbackType="invalid"
            {...register("terminos", {
              validate: (valor) =>
                valor || "Debes aceptar los términos y condiciones.",
            })}
          />
        </Form.Group>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Registrando…" : "Registrarse / Enviar"}
        </Button>

        {errorRegistro && (
          <Alert variant="danger" className="mt-3 mb-0">
            {errorRegistro}
          </Alert>
        )}

        {enviado && (
          <Alert variant="success" className="mt-3 mb-0">
            ¡Cuenta creada! Ya puedes iniciar sesión con tu usuario.
          </Alert>
        )}
      </Form>
    </Container>
  );
}

export default Contact;
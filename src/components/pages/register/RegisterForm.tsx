"use client";

import { submitFormAction } from "@/actions/sendEmailAction";
import { Button, Card, InputFields } from "@/components/shared";
import { useToast } from "@/context/ToastProvider";
import { InputData, InputType } from "@/enums";
import {
  RegisterFormSchema,
  registerFormSchema,
} from "@/lib/zod-schema/registerFormSchema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { setClientErrors } from "@/helpers/helpers-validation/handleFormErrors";

const dataInputsRegister: InputData[] = [
  {
    label: "Nazwa organizacji",
    name: "organization",
    type: InputType.TEXT,
    placeholder: "Pełna nazwa organizacji",
    required: true,
  },
  {
    label: "E-mail",
    name: "email",
    type: InputType.EMAIL,
    placeholder: "anna@wp.pl",
    required: true,
  },
  {
    label: "Telefon",
    name: "phoneNumber",
    type: InputType.NUMBER,
    placeholder: "600 100 200",
  },

  {
    label: "Wiadomość",
    name: "message",
    type: InputType.SUPER_TEXT,
    placeholder: "Napisz coś o swojej organizacji",
  },
];

const defaultValues = {
  organization: "",
  email: "",
  phoneNumber: "",
  message: "",
};

const RegisterForm = () => {
  const { toast } = useToast();

  const methods = useForm<RegisterFormSchema>({
    resolver: zodResolver(registerFormSchema),
    defaultValues,
    mode: "all",
  });

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
    reset,
    setError,
  } = methods;

  const onFormSubmit = async (data: RegisterFormSchema) => {
    try {
      const resp = await submitFormAction(data);

      if (resp?.validationErrors) {
        setClientErrors(resp.validationErrors, setError);
        return;
      }

      if (resp.success) {
        toast({
          title: "Wiadomość wysłana",
          description: resp.message || "Czekaj na odpowiedź",
          variant: "success",
        });
        reset();
      }
    } catch (err) {
      console.error("Form submission error:", err);

      toast({
        title: "Wystąpił błąd",
        description: "Nie udało się wysłać wiadomości. Spróbuj ponownie.",
        variant: "error",
      });
    }
  };

  return (
    <Card className="mx-auto md:w-full">
      <p className="mb-8 text-lg font-bold">Wyślij zgłoszenie rejestracyjne</p>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        <InputFields
          inputsData={dataInputsRegister}
          errorMsg={errors}
          register={register}
        />
        <p className="mb-8 text-sm text-font-light">
          Wysyłając zgłoszenie, zgadzasz się, żebyśmy skontaktowali się z Tobą w
          sprawie konta. Dane wykorzystamy wyłącznie w tym celu.
        </p>
        <Button
          isLoading={isSubmitting}
          type="submit"
          className="ml-auto !px-20 !py-4 !text-base"
        >
          Wyślij zgłoszenie
        </Button>
      </form>
    </Card>
  );
};

export default RegisterForm;

"use client";

import { submitFormAction } from "@/actions/sendEmailAction";
import { Button, Card, InputFields } from "@/components/shared";
import { useToast } from "@/context/ToastProvider";
import { InputData, InputType } from "@/enums";
import { useForm } from "react-hook-form";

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

const RegisterForm = () => {
  const { toast } = useToast();

  const methods = useForm({
    mode: "all",
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { isSubmitting, errors, isValid },
    reset,
  } = methods;

  const onFormSubmit = async (data: any) => {
    try {
      const result = await submitFormAction(data);

      if (result.success) {
        toast({
          title: "Wiadomość wysłana",
          description: result.message || "Czekaj na odpowiedź",
          variant: "success",
        });
        reset();
      } else {
        toast({
          title: "Wystąpił błąd",
          description: "Nie udało się wysłać wiadomości. Spróbuj ponownie.",
          variant: "error",
        });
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
      <p className="mb-8 text-xl font-semibold">
        Wyślij zgłoszenie rejestracyjne
      </p>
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

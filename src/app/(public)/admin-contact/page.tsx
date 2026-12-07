"use client";

import { submitFormAction } from "@/actions/sendEmailAction";
import { Button, Card, InputFields } from "@/components/shared";
import { useToast } from "@/context/ToastProvider";
import { InputData, InputType } from "@/enums";
import { useForm } from "react-hook-form";

const dataInputsRegister: InputData[] = [
  {
    label: "Email",
    name: "email",
    type: InputType.EMAIL,
  },
  {
    label: "Numer telefonu",
    name: "phoneNumber",
    type: InputType.NUMBER,
  },
  {
    label: "Nazwa organizacji",
    name: "organization",
    type: InputType.TEXT,
  },
  {
    label: "Wiadomość",
    name: "message",
    type: InputType.SUPER_TEXT,
  },
];

const AdminContactPage = () => {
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
    <div className="h-full flex-col items-center justify-center overflow-y-auto">
      <Card className="mx-auto w-5/6 max-w-[60rem] text-center sm:w-2/3">
        <h2 className="mb-4 text-lg font-semibold">Kontakt</h2>

        <p className="mb-10 text-font-dark">
          Reprezentujesz związek zawodowy i chcesz korzystać z aplikacji
          <span className="font-semibold"> Formy Pracy</span> w swojej
          działaności?
        </p>

        <div className="mb-4">
          Skontaktuj się z administratorem, aby utworzyć konto dla swojej
          organizacji.
        </div>
        <div className="">
          Email: <span className="font-semibold">wstapdoip@ozzip.pl</span>
        </div>
        <div className="mt-1">
          {" "}
          Telefon: <span className="font-semibold">514 252 205</span>
        </div>
      </Card>
      <Card className="mx-auto w-5/6 max-w-[60rem] sm:w-2/3">
        <form onSubmit={handleSubmit(onFormSubmit)}>
          <InputFields
            inputsData={dataInputsRegister}
            errorMsg={errors}
            register={register}
          />
          <Button
            isLoading={isSubmitting}
            type="submit"
            className="m-auto !px-20 !py-4 !text-base"
          >
            Wyślij
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default AdminContactPage;

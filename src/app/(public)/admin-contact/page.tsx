import CopyContactButton from "@/components/pages/register/CopyContactButton";
import RegisterForm from "@/components/pages/register/RegisterForm";
import { Card, Icon } from "@/components/shared";

const stepsData = [
  {
    header: "Wyślij zgłoszenie",
    message: "Podaj nazwę organizacji i dane kontaktowe.",
  },
  {
    header: "Potwierdzimy dane",
    message:
      "Skontaktujemy się z Tobą, żeby upewnić się, że konto trafi do właściwej osoby.",
  },
  {
    header: "Zaczynasz korzystać",
    message: "Zakładamy konto dla organizacji.",
  },
];

const contactData = [
  { type: "Telefon", contact: "514 252 205", icon: "phone" },
  { type: "E-mail", contact: "wstapdoip@ozzip.pl", icon: "mail" },
];

const RegisterPage = () => {
  return (
    <div className="container h-full flex-col items-center justify-center overflow-y-auto py-20">
      <div className="">
        <h1 className="text-xl font-bold">
          Załóż konto dla swojej organizacji
        </h1>

        <p className="mb-20 mt-8 text-font-light md:w-2/3">
          Formy Pracy to bezpłatne narzędzie dla związków zawodowych do
          głosowań, ankiet i referendów. Konta zakłada administrator, więc
          napisz do nas albo zadzwoń. Umówimy się na szczegóły.
        </p>
      </div>
      <div className="flex flex-col gap-8 md:flex-row">
        <div>
          {" "}
          <Card className="mb-8">
            <h2 className="mb-4 text-lg font-bold">Jak to wygląda</h2>
            <ul className="flex flex-col gap-8">
              {stepsData.map(({ header, message }, idx) => {
                return (
                  <li key={header} className="flex gap-8">
                    {" "}
                    <div className="mb-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                      {idx + 1}
                    </div>
                    <div>
                      <p className="font-bold">{header}</p>
                      <p className="text-font-light">{message}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
          <Card className="flex flex-col gap-8">
            {" "}
            <h2 className="text-lg font-bold">Wolisz porozmawiać?</h2>{" "}
            {contactData.map(({ contact, type, icon }) => {
              return (
                <Card
                  key={contact}
                  className="flex flex-col gap-4 !p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="rounded-sm bg-accent-lighter p-4">
                      <Icon icon={icon} size={16} className="bg-white" />
                    </div>

                    <div>
                      <p className="text-font-light">{type}</p>
                      <p>{contact}</p>
                    </div>
                  </div>
                  <CopyContactButton format="phone" />
                </Card>
              );
            })}
          </Card>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
};

export default RegisterPage;

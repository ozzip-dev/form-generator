import IconCart from "@/components/shared/icons/IconCart";
import { Card, Icon } from "@/components/shared";

const contactData = [
  {
    header: "Kontrola danych",
    subheader: "Decydujesz o zapisie i czasie przechowywania odpowiedzi.",
    icon: "database",
  },
  {
    header: "Ochrona prywatności",
    subheader:
      "Anonimowość dostosowana do charakteru głosowania. Warunki do swobodnego wyrażania opinii.",
    icon: "eye-off",
  },
  {
    header: "Dane w jednym miejscu",
    subheader:
      "Odpowiedzi bez rozpraszania danych pomiędzy papierowymi ankietami, pocztą elektroniczną i komunikatorami.",
    icon: "folder-closed",
  },
];

const Safety = () => {
  return (
    <div className="container py-20">
      <div className="grid overflow-hidden rounded-sm lg:grid-cols-2">
        <div className="relative isolate flex items-center overflow-hidden bg-[linear-gradient(to_left,color-mix(in_srgb,var(--color-accent-light)_40%,var(--color-accent))_0%,color-mix(in_srgb,var(--color-accent)_55%,#05070d)_45%,#070a12_100%)] p-8 py-28 text-white">
          {" "}
          <div>
            <p>Bezpieczeństwo i niezależoność</p>
            <h2 className="my-8 text-2xl font-extrabold leading-tight">
              Twoja organizacja. Twoje dane.
            </h2>
            <p className="text-gray">
              Informacje o członkach związku, opiniach pracowników i
              podejmowanych decyzjach pod szczególną ochroną.
            </p>
          </div>
        </div>
        <ul className="grid gap-4 bg-bg-light p-8">
          {contactData.map(({ subheader, header, icon }) => {
            return (
              <li key={header}>
                <Card className="flex flex-col gap-4 !p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-8">
                    <IconCart className="!p-4">
                      <Icon icon={icon} size={33} className="bg-white" />
                    </IconCart>

                    <div>
                      <p className="mb-2 text-lg font-extrabold">{header}</p>
                      <p className="text-font-light">{subheader}</p>
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Safety;

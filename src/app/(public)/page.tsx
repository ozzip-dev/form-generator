import Home from "@/components/pages/home/Home";
import {
  Faq,
  FormTemplates,
  Steps,
  Tool,
  Usage,
  Vote,
} from "@/components/pages/home/sections";
import HeroAnimation from "@/components/pages/home/sections/HeroAnimation";
import Safety from "@/components/pages/home/sections/Safety";
import Start from "@/components/pages/home/sections/Start";

const PageHome = () => {
  return (
    <Home>
      <HeroAnimation />
      <Tool />
      <Usage />
      <Safety />
      <FormTemplates />
      <Steps />
      <Vote />
      <Faq />
      {/* <Start /> */}
    </Home>
  );
};
export default PageHome;

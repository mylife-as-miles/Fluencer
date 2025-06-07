import { useState } from "react";
import { Button } from "./ui/button";
import { useSpeechStore } from "@/lib/speechStore";
import useLoadingStore from "@/lib/loadingStore";

interface AvatarOptions {
  age: "Young Adult" | "Adult" | "Senior";
  details: string;
  output: string;
  background: string;
}

interface CustomAvatarFormProps {
  onGenerate: (prompt: string) => void;
}

const CustomAvatarForm: React.FC<CustomAvatarFormProps> = ({ onGenerate }) => {
  const [options, setOptions] = useState<AvatarOptions>({
    age: "Young Adult",
    details: "",
    output: "",
    background: "",
  });

  const setGeneratedPrompt = useSpeechStore(
    (state) => state.setGeneratedPrompt
  );
  const { isLoading } = useLoadingStore();

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    setOptions({ ...options, [e.target.name]: e.target.value });
  };

  const generatePreview = () => {
    const prompt = `${options.age}, ${options.details}, ${options.output}, ${options.background}`;
    setGeneratedPrompt(prompt);
    onGenerate(prompt);
  };
  return (
    <div className="md:w-5/6 md:mx-auto">
      <div className="mb-4">
        <label htmlFor="age" className="block mb-2">
          Age
        </label>
        <select
          id="age"
          name="age"
          value={options.age}
          onChange={handleChange}
          className="w-full p-2 rounded bg-brand-input-background text-white"
        >
          <option value="Young Adult">Young Adult</option>
          <option value="Adult">Adult</option>
          <option value="Senior">Senior</option>
        </select>
      </div>

      <div className="mb-4">
        <label htmlFor="details" className="block mb-2">
          More details
        </label>
        <textarea
          id="details"
          name="details"
          value={options.details}
          onChange={handleChange}
          placeholder="Latina, doctor, light skin, brown hair, brown eyes"
          className="w-full p-2 rounded-xl bg-brand-input-background text-white focus:outline-none"
          rows={3}
        />
      </div>

      <div className="mb-4">
        <label htmlFor="output" className="block mb-2">
          Output
        </label>
        <textarea
          id="output"
          name="output"
          value={options.output}
          onChange={handleChange}
          placeholder="Doctors gown with stethoscope"
          className="w-full p-2 rounded-xl bg-brand-input-background text-white focus:outline-none"
          rows={3}
        />
      </div>

      <div className="mb-14">
        <label htmlFor="background" className="block mb-2">
          Background
        </label>
        <textarea
          id="background"
          name="background"
          value={options.background}
          onChange={handleChange}
          placeholder="White clinical background"
          className="w-full p-2 rounded-xl bg-brand-input-background text-white focus:outline-none"
          rows={3}
        />
      </div>

      <Button
        disabled={isLoading}
        onClick={generatePreview}
        className="text-white font-bold text-xl bg-gradient-to-tr from-brand-accent-blue via-brand-button-start to-brand-button-end py-5 w-1/2 hover:scale-105 transition-all ease-in-out"
      >
        Generate Preview
      </Button>
    </div>
  );
};

export default CustomAvatarForm;

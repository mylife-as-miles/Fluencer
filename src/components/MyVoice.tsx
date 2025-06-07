import { useEffect } from "react";
import { useVoiceStore } from "@/lib/voiceStore";
import MyVoiceForm from "./MyVoiceForm";
import MyVoiceList from "./MyVoiceList";

const MyVoice = () => {
  const { voices, showForm, fetchVoices } = useVoiceStore();

  // Fetch voices on component mount
  useEffect(() => {
    fetchVoices();
  }, [fetchVoices]);

  // Show form if explicitly requested or if no voices exist
  const shouldShowForm = showForm || voices.length === 0;

  return (
    <>
      {shouldShowForm ? <MyVoiceForm /> : <MyVoiceList />}
    </>
  );
};

export default MyVoice;

"use client";

import { motion } from "framer-motion";
import { FaGift } from "react-icons/fa6";

const AnimatedGift = () => {
  const url =
    "https://www.canva.com/design/DAGn6c-_xCo/RtDPtMQ8bFD4Bnvp5_Fgow/view?utm_content=DAGn6c-_xCo&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=hb23495cf59";

  return (
    <motion.div
      className="text-brand-button-start hover:text-brand-button-start/80 cursor-pointer"
      animate={{ y: [0, -8, 0] }}
      transition={{ repeat: Infinity, duration: 0.8, repeatType: "loop" }}
      onClick={() => window.open(url, "_blank")}
      title="Bonus"
    >
      <FaGift className="text-[15px] md:text-[25px]" />
    </motion.div>
  );
};

export default AnimatedGift;

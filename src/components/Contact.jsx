import React, { useState } from "react";
import { motion } from "framer-motion";
import emailjs from "@emailjs/browser";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { styles } from "../styles";
import { EarthCanvas } from "./canvas";
import { SectionWrapper } from "../hoc";
import { slideIn } from "../utils/motion";
import { buttonPrimary } from "./ui";
import { Sweep } from "./motion";

const field =
  "bg-tertiary py-4 px-5 placeholder:text-secondary/70 text-white rounded-lg border border-white/10 font-medium outline-none transition-[border-color,box-shadow] duration-200 focus:border-[#915EFF] focus:ring-2 focus:ring-[#915EFF]/30 aria-[invalid=true]:border-[#ff8a8a]";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Add your name."),
  email: z.string().trim().email("Enter an email like jane@company.com."),
  message: z
    .string()
    .trim()
    .min(10, "Add a little more detail (10 characters or more)."),
});

const Contact = () => {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ContactSchema),
  });

  const onSubmit = ({ name, email, message }) => {
    setLoading(true);
    emailjs
      .send(
        import.meta.env.VITE_APP_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_APP_EMAILJS_TEMPLATE_ID,
        {
          from_name: name,
          to_name: "7web devs",
          from_email: email,
          to_email: "7webconsulting@gmail.com",
          message: message,
        },
        import.meta.env.VITE_APP_EMAILJS_PUBLIC_KEY
      )
      .then(
        () => {
          setLoading(false);
          reset();
          toast.success("Message sent. I'll reply within a couple of days.");
        },
        (error) => {
          setLoading(false);
          console.error(error);
          toast.error(
            "The message didn't send. Try again, or email san.steven97@gmail.com."
          );
        }
      );
  };

  return (
    <div
      className={`xl:mt-12 flex xl:flex-row flex-col-reverse gap-10 overflow-hidden`}
    >
      <motion.div
        variants={slideIn("left", "tween", 0.2, 0.5)}
        className="flex-[0.75] bg-black-100 p-8 rounded-2xl"
      >
        <h2 className={styles.sectionHeadText}>Let's talk.</h2>
        <p className="mt-4 text-secondary text-[16px] leading-[26px]">
          Open to full-time roles. Write here, or email{" "}
          <a
            href="mailto:san.steven97@gmail.com"
            className="link-draw link-draw--on text-white"
          >
            san.steven97@gmail.com
          </a>
          . For a site or an app built for your business, see{" "}
          <a
            href="https://www.7webconsulting.com"
            target="_blank"
            rel="noreferrer"
            className="link-draw link-draw--on text-white"
          >
            7web
          </a>
          , my studio.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-10 flex flex-col gap-6"
          noValidate
        >
          <label className="flex flex-col">
            <span className="text-white font-medium mb-3">Name</span>
            <input
              {...register("name")}
              aria-invalid={errors.name ? "true" : "false"}
              name="name"
              placeholder="Jane Martin"
              autoComplete="name"
              className={field}
            />
            {errors.name && (
              <p className="mt-2 text-[#ff8a8a] text-sm">{errors.name.message}</p>
            )}
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-3">Email</span>
            <input
              {...register("email")}
              aria-invalid={errors.email ? "true" : "false"}
              name="email"
              type="email"
              placeholder="jane@company.com"
              autoComplete="email"
              className={field}
            />
            {errors.email && (
              <p className="mt-2 text-[#ff8a8a] text-sm">{errors.email.message}</p>
            )}
          </label>
          <label className="flex flex-col">
            <span className="text-white font-medium mb-3">Message</span>
            <textarea
              {...register("message")}
              aria-invalid={errors.message ? "true" : "false"}
              rows={7}
              name="message"
              placeholder="The role or project, and how I can help"
              className={field}
            />
            {errors.message && (
              <p className="mt-2 text-[#ff8a8a] text-sm">{errors.message.message}</p>
            )}
          </label>

          <Sweep>
          <button
            disabled={loading}
            type="submit"
            className={`${buttonPrimary} w-fit disabled:opacity-60 disabled:cursor-wait`}
          >
            {loading ? "Sending…" : "Send message"}
          </button>
          </Sweep>
        </form>
      </motion.div>

      <motion.div
        variants={slideIn("right", "tween", 0.2, 0.5)}
        className="xl:flex-1 xl:h-auto md:h-[550px] h-[350px]"
      >
        <EarthCanvas />
      </motion.div>
    </div>
  );
};

export default SectionWrapper(Contact, "contact");

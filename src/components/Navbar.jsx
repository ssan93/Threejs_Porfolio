import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { styles } from "../styles";
import { navLinks } from "../constants";
import { sevenweb, menu, close, github, linkedin, mail } from "../assets";

const Navbar = () => {
  const [active, setActive] = useState("");
  const [toggle, setToggle] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      if (scrollTop > 100) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <nav
      className={`${
        styles.paddingX
      } w-full flex items-center py-5 fixed top-0 z-20 ${
        scrolled
          ? "bg-primary/85 backdrop-blur-md border-b border-white/5"
          : "bg-transparent border-b border-transparent"
      } transition-[background-color,border-color] duration-300`}
    >
      <div className="w-full flex justify-between items-center max-w-7xl mx-auto">
        <Link
          to="/"
          className="flex items-center gap-2"
          onClick={() => {
            setActive("");
            window.scrollTo(0, 0);
          }}
        >
          <img
            src={sevenweb}
            alt=""
            className="w-9 h-9 object-fit bg-black rounded-full border-2 p-1 overflow-visible"
          />
          <p className="text-white text-[17px] font-bold cursor-pointer flex items-baseline gap-2">
            Steven San
            <span className="md:inline hidden text-secondary font-medium text-[15px]">
              Full-stack engineer
            </span>
          </p>
        </Link>

        <ul className="list-none hidden sm:flex flex-row gap-10">
          {navLinks.map((nav) => (
            <li
              key={nav.id}
              className={`${
                active === nav.title ? "text-white" : "text-secondary"
              } hover:text-white text-[16px] font-medium cursor-pointer transition-colors`}
              onClick={() => setActive(nav.title)}
            >
              <a href={`#${nav.id}`} className="link-draw">{nav.title}</a>
            </li>
          ))}
          <li
            className="
            flex 
            gap-4
            items-center
          "
          >
            <a
              href="https://github.com/ssan93"
              aria-label="GitHub"
              target="_blank"
              rel="noreferrer"
            >
              <img
                src={github}
                alt=""
                className="w-6 h-6 object-contain"
              />
            </a>
            <a
              href="https://linkedin.com/in/steven-san7"
              aria-label="LinkedIn"
              target="_blank"
              rel="noreferrer"
            >
              <img
                src={linkedin}
                alt=""
                className="w-5 h-5 object-contain"
              />
            </a>
            <a
              href="mailto:san.steven97@gmail.com"
              aria-label="Email"
              target="_blank"
              rel="noreferrer"
            >
              <img src={mail} alt="" className="w-5 h-5 object-contain" />
            </a>
          </li>
        </ul>

        <div className="sm:hidden flex flex-1 justify-end items-center">
          <button
            type="button"
            aria-label={toggle ? "Close menu" : "Open menu"}
            aria-expanded={toggle}
            className="grid place-items-center w-11 h-11 -mr-2 rounded-lg"
            onClick={() => setToggle(!toggle)}
          >
            <img
              src={toggle ? close : menu}
              alt=""
              className="w-[26px] h-[26px] object-contain"
            />
          </button>

          <div
            className={`${
              !toggle ? "hidden" : "flex"
            } p-6 bg-tertiary border border-white/10 shadow-card absolute top-20 right-0 mx-4 my-2 min-w-[140px] z-10 rounded-xl`}
          >
            <ul className="list-none flex justify-end items-start flex-1 flex-col gap-4">
              {navLinks.map((nav) => (
                <li
                  key={nav.id}
                  className={`font-poppins font-medium cursor-pointer text-[16px] ${
                    active === nav.title ? "text-white" : "text-secondary"
                  }`}
                  onClick={() => {
                    setToggle(!toggle);
                    setActive(nav.title);
                  }}
                >
                  <a href={`#${nav.id}`}>{nav.title}</a>
                </li>
              ))}
              <li
                className="
                flex 
                gap-4
                items-center
              "
              >
                <a
                  href="https://github.com/ssan93"
                  aria-label="GitHub"
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={github}
                    alt=""
                    className="w-6 h-6 object-contain"
                  />
                </a>
                <a
                  href="https://linkedin.com/in/steven-san7"
                  aria-label="LinkedIn"
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={linkedin}
                    alt=""
                    className="w-5 h-5 object-contain"
                  />
                </a>
                <a
                  href="mailto:san.steven97@gmail.com"
                  aria-label="Email"
                  target="_blank"
                  rel="noreferrer"
                >
                  <img
                    src={mail}
                    alt=""
                    className="w-5 h-5 object-contain"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

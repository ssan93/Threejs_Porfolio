const Footer = () => (
  <footer className="border-t border-white/5">
    <div className="max-w-7xl mx-auto sm:px-16 px-6 py-8 flex flex-col sm:flex-row gap-3 justify-between text-[14px] text-secondary">
      <p>© {new Date().getFullYear()} Steven San · Paris</p>
      <p>
        Freelance as{" "}
        <a
          href="https://www.7webconsulting.com"
          target="_blank"
          rel="noreferrer"
          className="text-white-100 hover:text-white underline-offset-4 hover:underline"
        >
          7web Consulting
        </a>
      </p>
    </div>
  </footer>
);

export default Footer;

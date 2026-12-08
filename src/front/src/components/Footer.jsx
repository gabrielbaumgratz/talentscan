// Rodape da pagina inicial. Nas telas de trabalho e de login ele so atrapalha.
// O ano vem do relogio, entao vira sozinho.
function Footer() {
  return (
    <footer className="rodape no-print">
      <p>© {new Date().getFullYear()} TalentScan. Todos os direitos reservados.</p>
      <p>
        Desenvolvido por{" "}
        <a href="https://gabrielbaumgratz.com.br/" target="_blank" rel="noopener noreferrer">Gabriel Baumgratz</a>
      </p>
    </footer>
  );
}

export default Footer;

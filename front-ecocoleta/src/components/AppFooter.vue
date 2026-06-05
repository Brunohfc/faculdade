<template>
  <footer class="footer">
    <div class="footer-container">
      <div class="footer-brand">
        <i class="pi pi-globe"></i>
        <span>Eco<strong>Leta</strong></span>
      </div>
      <p class="footer-text">
        ♻️ Descarte consciente de lixo eletrônico &mdash; Anápolis, GO
      </p>
      <p class="footer-copy">&copy; 2026 EcoLeta. Projeto acadêmico.</p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--eco-green-dark);
  color: rgba(255,255,255,0.85);
  padding: 1.5rem 1rem;
  text-align: center;
  margin-top: 2rem;
}
.footer-container {
  max-width: 1200px;
  margin: 0 auto;
}
.footer-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
  color: white;
}
.footer-text { font-size: 0.9rem; margin-bottom: 0.25rem; }
.footer-copy { font-size: 0.8rem; opacity: 0.7; }
</style>

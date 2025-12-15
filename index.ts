import { parseStringPromise } from 'xml2js';

const CAS_BASE = 'https://sso.ut-capitole.fr/cas';
const PORT = 3000;

// URL du service (le endpoint de callback local)
const SERVICE_URL = encodeURIComponent(`http://localhost:${PORT}/callback`);

Bun.serve({
	port: PORT,

	async fetch(req) {
		const url = new URL(req.url);

		// -------------------------
		// 1. Page home → propose login
		// -------------------------
		if (url.pathname === '/') {
			return new Response(
				`<h1>Test CAS UT Capitole</h1>
         <a href="/login">Se connecter via CAS</a>`,
				{ headers: { 'Content-Type': 'text/html' } }
			);
		}

		// -------------------------
		// 2. Redirection vers CAS
		// -------------------------
		if (url.pathname === '/login') {
			const redirectUrl = `${CAS_BASE}/login?service=${SERVICE_URL}`;
			return Response.redirect(redirectUrl, 302);
		}

		// -------------------------
		// 3. Callback CAS
		// -------------------------
		if (url.pathname === '/callback') {
			const ticket = url.searchParams.get('ticket');

			if (!ticket) {
				return new Response('❌ Aucun ticket CAS reçu', {
					status: 400,
				});
			}

			// --- Validation du ticket ---
			const validateUrl = `${CAS_BASE}/serviceValidate?ticket=${ticket}&service=${SERVICE_URL}`;

			const res = await fetch(validateUrl);
			const xml = await res.text();

			// Parse XML
			const data = await parseStringPromise(xml, {
				explicitArray: false,
			});

			return new Response(
				`<h1>Réponse CAS brute</h1>
         <pre>${xml.replace(/</g, '&lt;')}</pre>

         <h1>Réponse CAS parsée</h1>
         <pre>${JSON.stringify(data, null, 2)}</pre>`,
				{ headers: { 'Content-Type': 'text/html' } }
			);
		}

		return new Response('Not found', { status: 404 });
	},
});

console.log(`➡️ Serveur CAS Test running on http://localhost:${PORT}`);

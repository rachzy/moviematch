const sendMail = jest.fn();
const createTransport = jest.fn(() => ({ sendMail }));
jest.mock('nodemailer', () => ({ createTransport }));

import { MailService } from './mail.service';

describe('MailService', () => {
  const env = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...env };
    delete process.env.MAIL_HOST;
    delete process.env.MAIL_PORT;
    delete process.env.MAIL_USER;
    delete process.env.MAIL_PASSWORD;
    delete process.env.MAIL_FROM;
    delete process.env.WWW_URL;
    delete process.env.MAIL_TLS_INSECURE;
  });
  afterAll(() => {
    process.env = env;
  });

  it('usa os padrões do Mailpit, sem autenticação', () => {
    new MailService();
    expect(createTransport).toHaveBeenCalledWith({
      host: 'mailpit',
      port: 1025,
      auth: undefined,
    });
  });

  it('autentica quando MAIL_USER está definido', () => {
    process.env.MAIL_HOST = 'smtp.exemplo.com';
    process.env.MAIL_PORT = '587';
    process.env.MAIL_USER = 'user';
    process.env.MAIL_PASSWORD = 'pass';
    new MailService();
    expect(createTransport).toHaveBeenCalledWith({
      host: 'smtp.exemplo.com',
      port: 587,
      auth: { user: 'user', pass: 'pass' },
    });
  });

  it('aceita certificado autoassinado quando MAIL_TLS_INSECURE=true', () => {
    process.env.MAIL_TLS_INSECURE = 'true';
    new MailService();
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ tls: { rejectUnauthorized: false } }),
    );
  });

  it('envia o link de verificação para o destinatário', async () => {
    process.env.WWW_URL = 'https://moviematch.com';
    process.env.MAIL_FROM = 'no@mm.com';

    await new MailService().sendVerificationEmail(
      'a@a.com',
      'tok123',
      '123456',
    );

    const mail = sendMail.mock.calls[0][0];
    expect(mail.to).toBe('a@a.com');
    expect(mail.from).toBe('no@mm.com');
    expect(mail.html).toContain(
      'https://moviematch.com/verify-email?token=tok123',
    );
    expect(mail.html).toContain('123456');
  });

  describe('sendNewReleasesEmail', () => {
    const movie = {
      id: 194,
      title: 'Amélie',
      year: 2001,
      posterUrl: 'https://image.tmdb.org/t/p/w500/x.jpg',
      rating: null,
      genreIds: [35],
    };

    it('envia título, ano e pôster de cada filme para o destinatário', async () => {
      await new MailService().sendNewReleasesEmail('a@a.com', [movie]);

      const mail = sendMail.mock.calls[0][0];
      expect(mail.to).toBe('a@a.com');
      expect(mail.subject).toContain('lançamentos');
      expect(mail.html).toContain('Amélie');
      expect(mail.html).toContain('2001');
      expect(mail.html).toContain(movie.posterUrl);
    });

    it('escapa HTML no título', async () => {
      await new MailService().sendNewReleasesEmail('a@a.com', [
        { ...movie, title: '<script>x</script>' },
      ]);

      const { html } = sendMail.mock.calls[0][0];
      expect(html).not.toContain('<script>');
      expect(html).toContain('&lt;script&gt;');
    });

    it('ano e pôster nulos não quebram o e-mail', async () => {
      await new MailService().sendNewReleasesEmail('a@a.com', [
        { ...movie, year: null, posterUrl: null },
      ]);

      const { html } = sendMail.mock.calls[0][0];
      expect(html).toContain('Amélie');
      expect(html).not.toContain('null');
      expect(html).not.toContain('undefined');
    });
  });

  it('propaga erro do SMTP', async () => {
    sendMail.mockRejectedValue(new Error('smtp fora'));
    await expect(
      new MailService().sendVerificationEmail('a@a.com', 't', '1'),
    ).rejects.toThrow('smtp fora');
  });
});

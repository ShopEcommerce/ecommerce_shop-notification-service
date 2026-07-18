process.env.RABBITMQ_URL = "amqp://guest:guest@localhost:5672";
process.env.JWT_SECRET = "test-secret-key-for-jest";
process.env.DATABASE_URL =
  "postgresql://postgres:postgres@localhost:5432/notification_db?schema=public";
process.env.SMTP_HOST = "localhost";
process.env.SMTP_PORT = "1025";
process.env.EMAIL_FROM = '"Teleshop" <noreply@teleshop.com>';
process.env.FRONTEND_URL = "http://localhost:5173";

beforeEach(() => {
  jest.clearAllMocks();
});

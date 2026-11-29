-- Prisma `migrate dev` pravi privremenu (shadow) bazu, pa korisniku treba pravo da kreira baze.
GRANT ALL PRIVILEGES ON *.* TO 'ocenjivanje'@'%';
FLUSH PRIVILEGES;

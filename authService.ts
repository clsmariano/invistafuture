
export interface User {
  id: string;
  name: string;
  email: string;
  password: string; // Em app real, isso seria hash
}

const USERS_KEY = 'invistapro_users_db';
const SESSION_KEY = 'invistapro_session';

export const authService = {
  // Busca todos os usuários
  getUsers: (): User[] => {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  // Registra novo usuário
  register: (name: string, email: string, password: string): { success: boolean; message: string } => {
    const users = authService.getUsers();
    
    if (users.find(u => u.email === email)) {
      return { success: false, message: 'E-mail já cadastrado.' };
    }

    const newUser: User = {
      id: crypto.randomUUID(),
      name,
      email,
      password
    };

    users.push(newUser);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return { success: true, message: 'Conta criada com sucesso!' };
  },

  // Realiza login
  login: (email: string, password: string): { success: boolean; user?: User; message: string } => {
    const users = authService.getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Remove a senha do objeto de sessão por segurança básica
      const { password, ...safeUser } = user;
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
      return { success: true, user: user, message: 'Login realizado.' };
    }

    return { success: false, message: 'E-mail ou senha incorretos.' };
  },

  // Logout
  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  // Verifica usuário atual
  getCurrentUser: (): Omit<User, 'password'> | null => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  },

  // Verifica se está autenticado
  isAuthenticated: (): boolean => {
    return !!localStorage.getItem(SESSION_KEY);
  }
};

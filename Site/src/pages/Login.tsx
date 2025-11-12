import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Mail, Lock, Github, Facebook, Linkedin } from "lucide-react";

const Login = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (isSignUp) {
      // Simular registro
      localStorage.setItem("user", JSON.stringify({ 
        name: formData.name, 
        email: formData.email 
      }));
      toast({
        title: "Conta criada com sucesso!",
        description: "Você pode fazer login agora.",
      });
      setIsSignUp(false);
    } else {
      // Simular login
      localStorage.setItem("user", JSON.stringify({ 
        name: formData.name || "Usuário", 
        email: formData.email 
      }));
      toast({
        title: "Login realizado!",
        description: "Bem-vindo ao IoTerra.",
      });
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-primary/20 flex items-center justify-center p-4">
      <div className={`container-auth ${isSignUp ? "active" : ""}`}>
        {/* Sign Up Form */}
        <div className="form-container sign-up">
          <form onSubmit={handleSubmit}>
            <h1 className="text-2xl font-bold text-foreground mb-4">Criar Conta</h1>
            <div className="social-icons">
              <button type="button" className="icon">
                <Mail className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Facebook className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Github className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs text-muted-foreground">ou use seu email para registro</span>
            <Input
              type="text"
              placeholder="Nome"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="mt-4"
              required
            />
            <Input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-2"
              required
            />
            <Input
              type="password"
              placeholder="Senha"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="mt-2"
              required
            />
            <Button type="submit" variant="auth" className="mt-4">
              Registrar
            </Button>
          </form>
        </div>

        {/* Sign In Form */}
        <div className="form-container sign-in">
          <form onSubmit={handleSubmit}>
            <h1 className="text-2xl font-bold text-foreground mb-4">Entrar</h1>
            <div className="social-icons">
              <button type="button" className="icon">
                <Mail className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Facebook className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Github className="w-4 h-4" />
              </button>
              <button type="button" className="icon">
                <Linkedin className="w-4 h-4" />
              </button>
            </div>
            <span className="text-xs text-muted-foreground">ou use seu email e senha</span>
            <Input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="mt-4"
              required
            />
            <Input
              type="password"
              placeholder="Senha"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="mt-2"
              required
            />
            <a href="#" className="text-xs text-foreground/70 hover:text-foreground mt-3 block">
              Esqueceu sua senha?
            </a>
            <Button type="submit" variant="auth" className="mt-4">
              Entrar
            </Button>
          </form>
        </div>

        {/* Toggle Container */}
        <div className="toggle-container">
          <div className="toggle">
            <div className="toggle-panel toggle-left">
              <h1 className="text-3xl font-bold text-white mb-4">Bem-vindo de volta!</h1>
              <p className="text-sm text-white/90 mb-6">
                Entre com suas credenciais para acessar todas as funcionalidades do IoTerra
              </p>
              <Button
                type="button"
                variant="outline-auth"
                onClick={() => setIsSignUp(false)}
              >
                Entrar
              </Button>
            </div>
            <div className="toggle-panel toggle-right">
              <h1 className="text-3xl font-bold text-white mb-4">Olá, Amigo!</h1>
              <p className="text-sm text-white/90 mb-6">
                Registre-se com seus dados pessoais para usar todas as funcionalidades do site
              </p>
              <Button
                type="button"
                variant="outline-auth"
                onClick={() => setIsSignUp(true)}
              >
                Registrar
              </Button>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .container-auth {
          background-color: white;
          border-radius: 30px;
          box-shadow: 0 5px 15px rgba(0, 0, 0, 0.35);
          position: relative;
          overflow: hidden;
          width: 768px;
          max-width: 100%;
          min-height: 480px;
        }

        .form-container {
          position: absolute;
          top: 0;
          height: 100%;
          transition: all 0.6s ease-in-out;
        }

        .sign-in {
          left: 0;
          width: 50%;
          z-index: 2;
        }

        .container-auth.active .sign-in {
          transform: translateX(100%);
        }

        .sign-up {
          left: 0;
          width: 50%;
          opacity: 0;
          z-index: 1;
        }

        .container-auth.active .sign-up {
          transform: translateX(100%);
          opacity: 1;
          z-index: 5;
          animation: move 0.6s;
        }

        @keyframes move {
          0%, 49.99% {
            opacity: 0;
            z-index: 1;
          }
          50%, 100% {
            opacity: 1;
            z-index: 5;
          }
        }

        .form-container form {
          background-color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 40px;
          height: 100%;
        }

        .social-icons {
          display: flex;
          gap: 12px;
          margin: 20px 0 10px;
        }

        .social-icons .icon {
          border: 1px solid hsl(var(--border));
          border-radius: 8px;
          display: inline-flex;
          justify-content: center;
          align-items: center;
          width: 40px;
          height: 40px;
          transition: var(--transition-smooth);
          background: transparent;
          color: hsl(var(--foreground));
        }

        .social-icons .icon:hover {
          background: hsl(var(--primary));
          color: white;
          border-color: hsl(var(--primary));
        }

        .toggle-container {
          position: absolute;
          top: 0;
          left: 50%;
          width: 50%;
          height: 100%;
          overflow: hidden;
          transition: all 0.6s ease-in-out;
          border-radius: 150px 0 0 100px;
          z-index: 1000;
        }

        .container-auth.active .toggle-container {
          transform: translateX(-100%);
          border-radius: 0 150px 100px 0;
        }

        .toggle {
          background: linear-gradient(135deg, hsl(var(--primary)), hsl(var(--accent)));
          height: 100%;
          color: white;
          position: relative;
          left: -100%;
          height: 100%;
          width: 200%;
          transform: translateX(0);
          transition: all 0.6s ease-in-out;
        }

        .container-auth.active .toggle {
          transform: translateX(50%);
        }

        .toggle-panel {
          position: absolute;
          width: 50%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          padding: 0 30px;
          text-align: center;
          top: 0;
          transform: translateX(0);
          transition: all 0.6s ease-in-out;
        }

        .toggle-left {
          transform: translateX(-200%);
        }

        .container-auth.active .toggle-left {
          transform: translateX(0);
        }

        .toggle-right {
          right: 0;
          transform: translateX(0);
        }

        .container-auth.active .toggle-right {
          transform: translateX(200%);
        }

        @media (max-width: 768px) {
          .container-auth {
            min-height: 600px;
          }
          
          .form-container {
            width: 100% !important;
          }
          
          .sign-in {
            width: 100%;
          }
          
          .sign-up {
            width: 100%;
          }
          
          .toggle-container {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;

import { createContext, useContext, useState } from "react";
import * as authService from "../services/AuthService";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('usuario')) || null;
        } catch {
            return null;
        }
    });

    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState('');

    const entrar = async (email, senha) => {
        setCarregando(true);
        setErro('');
        
        try {
            const dados = await authService.login(email, senha);
            authService.salvarSessao(dados.token, dados.usuario);
            setUsuario(dados.usuario);
            return true;
        } catch (e){
            setErro('Email ou senha inválidos');
            return false;
        } finally {
            setCarregando(false);
        }
    };

    const entrarComGoogle = async (credential) => {
        setCarregando(true);
        setErro('');
        try {
            const dados = await authService.loginGoogle(credential);
            authService.salvarSessao(dados.token, dados.usuario);
            setUsuario(dados.usuario);
            return true;
        } catch (e) {
            setErro('Não foi possível entrar com o Google');
            return false;
        } finally {
            setCarregando(false);
        }
    };

    const sair = () => {
        authService.limparSessao();
        setUsuario(null);
    };
    const atualizarUsuarioLocal = (dadosAtualizados) => {
    setUsuario((prev) => {
        const novoUsuario = { ...prev, ...dadosAtualizados };
        localStorage.setItem('usuario', JSON.stringify(novoUsuario));
        return novoUsuario;
    });
    };

    return(
        <AuthContext.Provider value={{ usuario, entrar, entrarComGoogle, sair, atualizarUsuarioLocal, carregando, erro }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
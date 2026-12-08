import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { cadastrarUsuario, loginUsuario } from '../services/authService';
import SyntaxLogo from '../components/SyntaxLogo';
import { COLORS } from '../theme';

export default function LoginScreen({ onAuthSuccess }) {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function handleSubmit() {
    setErro('');

    const emailLimpo = email.trim().toLowerCase();
    const nomeLimpo = nome.trim();

    if (!emailLimpo || !senha || (modoCadastro && !nomeLimpo)) {
      setErro(
        modoCadastro
          ? 'Preencha nome, e-mail e senha para cadastrar.'
          : 'Informe seu e-mail e senha para entrar.'
      );
      return;
    }

    if (modoCadastro && senha.length < 6) {
      setErro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setCarregando(true);
    try {
      const dados = modoCadastro
        ? await cadastrarUsuario({ nome: nomeLimpo, email: emailLimpo, senha })
        : await loginUsuario({ email: emailLimpo, senha });

      if (dados?.usuario && onAuthSuccess) {
        onAuthSuccess(dados.usuario);
      }
    } catch (err) {
      setErro(err.message || 'Não foi possível concluir a autenticação.');
    } finally {
      setCarregando(false);
    }
  }

  function alternarModo() {
    setErro('');
    setModoCadastro((prev) => !prev);
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <View style={styles.header}>
          <SyntaxLogo />
          <Text style={styles.titulo}>
            {modoCadastro ? 'Criar sua conta' : 'Bem-vindo de volta'}
          </Text>
          <Text style={styles.subtitulo}>
            {modoCadastro
              ? 'Comece sua trilha de programação passo a passo.'
              : 'Entre para continuar suas aulas e falar com o tutor.'}
          </Text>
        </View>

        <View style={styles.form}>
          {modoCadastro && (
            <View style={styles.campo}>
              <Text style={styles.label}>Nome</Text>
              <TextInput
                style={styles.input}
                placeholder="Seu nome completo"
                placeholderTextColor="#71717A"
                value={nome}
                onChangeText={setNome}
                autoCapitalize="words"
                editable={!carregando}
              />
            </View>
          )}

          <View style={styles.campo}>
            <Text style={styles.label}>E-mail</Text>
            <TextInput
              style={styles.input}
              placeholder="aluno@exemplo.com"
              placeholderTextColor="#71717A"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!carregando}
            />
          </View>

          <View style={styles.campo}>
            <Text style={styles.label}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="Mínimo de 6 caracteres"
              placeholderTextColor="#71717A"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              editable={!carregando}
            />
          </View>

          {erro ? <Text style={styles.erroTexto}>{erro}</Text> : null}

          <TouchableOpacity
            style={[styles.botaoPrincipal, carregando && styles.botaoDesabilitado]}
            onPress={handleSubmit}
            disabled={carregando}
            activeOpacity={0.85}
          >
            {carregando ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoPrincipalTexto}>
                {modoCadastro ? 'Cadastrar' : 'Entrar'}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.botaoSecundario}
            onPress={alternarModo}
            disabled={carregando}
          >
            <Text style={styles.botaoSecundarioTexto}>
              {modoCadastro
                ? 'Já tem uma conta? Fazer login'
                : 'Ainda não tem conta? Cadastre-se'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  inner: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    marginBottom: 28,
  },
  titulo: {
    color: '#F8FAFC',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 6,
  },
  subtitulo: {
    color: '#94A3B8',
    fontSize: 15,
    lineHeight: 22,
  },
  form: {
    gap: 14,
  },
  campo: {
    gap: 6,
  },
  label: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: '#F8FAFC',
    fontSize: 15,
  },
  erroTexto: {
    color: '#F87171',
    fontSize: 13,
    lineHeight: 18,
  },
  botaoPrincipal: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },
  botaoDesabilitado: {
    opacity: 0.65,
  },
  botaoPrincipalTexto: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  botaoSecundario: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  botaoSecundarioTexto: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '500',
  },
});
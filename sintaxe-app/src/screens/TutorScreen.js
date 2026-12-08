import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { gerarAtividadeAula, tirarDuvidaAula } from '../services/iaService';
import { COLORS } from '../theme';

const MODES = [
  { label: 'Tirar dúvida', prompt: 'Me ajude com uma dúvida de programação: ' },
  { label: 'Explicar conceito', prompt: 'Explique de forma simples o conceito de ' },
];

export default function TutorScreen() {
  const [mensagens, setMensagens] = useState([]);
  const [pergunta, setPergunta] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState('');

  async function enviarPergunta(texto = pergunta) {
    const perguntaLimpa = texto.trim();
    if (!perguntaLimpa || carregando) return;

    setErro('');
    setPergunta('');
    setMensagens((atuais) => [...atuais, { role: 'user', text: perguntaLimpa }]);
    setCarregando(true);
    try {
      const dados = await tirarDuvidaAula({
        cursoTitulo: '',
        aulaTitulo: '',
        resumoTema: '',
        pergunta: perguntaLimpa,
      });
      setMensagens((atuais) => [
        ...atuais,
        { role: 'assistant', text: dados?.resposta || 'Sem resposta no momento.' },
      ]);
    } catch (requestError) {
      setErro(requestError?.message || 'Não foi possível consultar o tutor.');
    } finally {
      setCarregando(false);
    }
  }

  async function gerarAtividade() {
    if (carregando) return;
    setErro('');
    setMensagens((atuais) => [...atuais, { role: 'user', text: 'Gerar atividade de programação' }]);
    setCarregando(true);
    try {
      const dados = await gerarAtividadeAula({
        cursoTitulo: '',
        aulaTitulo: '',
        resumoTema: '',
        nivel: 'iniciante',
        quantidade: 3,
      });
      const questoes = Array.isArray(dados?.questoes) ? dados.questoes : [];
      const resposta = questoes.length
        ? questoes
            .map((questao, index) => {
              const opcoes = (questao.alternativas || [])
                .map((alternativa, opcao) => `${String.fromCharCode(65 + opcao)}. ${alternativa}`)
                .join('\n');
              return `${index + 1}. ${questao.enunciado}${opcoes ? `\n${opcoes}` : ''}`;
            })
            .join('\n\n')
        : 'Não foi possível gerar uma atividade agora. Tente novamente.';
      setMensagens((atuais) => [...atuais, { role: 'assistant', text: resposta }]);
    } catch (requestError) {
      setErro(requestError?.message || 'Não foi possível gerar a atividade.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerIcon}><Text style={styles.sparkle}>✦</Text></View>
        <View>
          <Text style={styles.title}>Tutor IA</Text>
          <Text style={styles.subtitle}>Seu parceiro para aprender programação</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.chat} showsVerticalScrollIndicator={false}>
        {mensagens.length === 0 ? (
          <View style={styles.welcome}>
            <Text style={styles.welcomeMark}>{'< / >'}</Text>
            <Text style={styles.welcomeTitle}>O que vamos aprender hoje?</Text>
            <Text style={styles.welcomeText}>
              Pergunte sobre código, lógica ou conceitos. Você também pode gerar uma atividade rápida.
            </Text>
          </View>
        ) : null}

        {mensagens.map((mensagem, index) => (
          <View
            key={`${index}-${mensagem.role}`}
            style={[
              styles.message,
              mensagem.role === 'user' ? styles.userMessage : styles.assistantMessage,
            ]}
          >
            {mensagem.role === 'assistant' ? <Text style={styles.messageLabel}>TUTOR IA</Text> : null}
            <Text style={styles.messageText}>{mensagem.text}</Text>
          </View>
        ))}

        {carregando ? (
          <View style={[styles.message, styles.assistantMessage, styles.loadingMessage]}>
            <ActivityIndicator size="small" color={COLORS.primary} />
            <Text style={styles.subtitle}>Pensando...</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.composerArea}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modes}>
          {MODES.map((mode) => (
            <TouchableOpacity
              key={mode.label}
              style={styles.modeButton}
              onPress={() => setPergunta(mode.prompt)}
              disabled={carregando}
            >
              <Text style={styles.modeText}>{mode.label}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.modeButton} onPress={gerarAtividade} disabled={carregando}>
            <Text style={styles.modeText}>Gerar atividade</Text>
          </TouchableOpacity>
        </ScrollView>
        {erro ? <Text style={styles.error}>{erro}</Text> : null}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            placeholder="Escreva sua pergunta..."
            placeholderTextColor="#64748B"
            value={pergunta}
            onChangeText={setPergunta}
            multiline
            editable={!carregando}
          />
          <TouchableOpacity
            style={[styles.sendButton, carregando && styles.disabled]}
            onPress={() => enviarPergunta()}
            disabled={carregando || !pergunta.trim()}
            accessibilityLabel="Enviar pergunta"
          >
            <Text style={styles.sendText}>↑</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 21,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparkle: {
    color: COLORS.primary,
    fontSize: 23,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '800',
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 3,
  },
  chat: {
    padding: 20,
    gap: 12,
    flexGrow: 1,
  },
  welcome: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
  },
  welcomeMark: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontSize: 31,
    fontWeight: '800',
    textShadowColor: COLORS.primaryGlow,
    textShadowRadius: 12,
    marginBottom: 18,
  },
  welcomeTitle: {
    color: '#F1F5F9',
    fontSize: 19,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 9,
  },
  welcomeText: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  message: {
    maxWidth: '88%',
    borderRadius: 17,
    padding: 14,
    gap: 7,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 5,
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderBottomLeftRadius: 5,
  },
  messageLabel: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },
  messageText: {
    color: '#E2E8F0',
    fontSize: 14,
    lineHeight: 21,
  },
  loadingMessage: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  composerArea: {
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
  },
  modes: {
    paddingHorizontal: 16,
    paddingBottom: 10,
    gap: 8,
  },
  modeButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 999,
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  modeText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  error: {
    color: '#FCA5A5',
    fontSize: 12,
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 9,
    paddingHorizontal: 16,
  },
  input: {
    flex: 1,
    maxHeight: 100,
    minHeight: 46,
    color: '#F8FAFC',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 15,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendText: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '700',
  },
  disabled: {
    opacity: 0.5,
  },
});

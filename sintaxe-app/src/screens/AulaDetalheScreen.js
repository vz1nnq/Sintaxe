import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import VideoPlayerCard from '../components/VideoPlayerCard';
import { concluirAula } from '../services/cursoService';
import { gerarAtividadeAula, tirarDuvidaAula } from '../services/iaService';
import { COLORS } from '../theme';

export default function AulaDetalheScreen({
  aula,
  curso,
  usuario,
  onVoltarAulas,
  onAulaConcluida,
}) {
  const [concluidaLocal, setConcluidaLocal] = useState(Boolean(aula?.concluida));
  const [concluindo, setConcluindo] = useState(false);

  // Estado do tutor de IA (dúvidas)
  const [pergunta, setPergunta] = useState('');
  const [respostaIA, setRespostaIA] = useState('');
  const [enviandoDuvida, setEnviandoDuvida] = useState(false);

  // Estado da atividade gerada pela IA
  const [questoes, setQuestoes] = useState([]);
  const [respostasSelecionadas, setRespostasSelecionadas] = useState({});
  const [gerandoAtividade, setGerandoAtividade] = useState(false);

  const [erroAcao, setErroAcao] = useState('');

  const contextoAula = {
    cursoTitulo: curso?.titulo || '',
    aulaTitulo: aula?.titulo || '',
    resumoTema: aula?.resumo_tema || '',
  };

  async function handleEnviarDuvida() {
    setErroAcao('');
    const textoPergunta = pergunta.trim();
    if (!textoPergunta) {
      setErroAcao('Digite sua dúvida sobre o tema desta aula antes de enviar.');
      return;
    }

    setEnviandoDuvida(true);
    try {
      const dados = await tirarDuvidaAula({
        ...contextoAula,
        pergunta: textoPergunta,
      });
      setRespostaIA(dados?.resposta || 'Sem resposta do tutor no momento.');
    } catch (err) {
      setErroAcao(err.message || 'Erro ao consultar o tutor de IA.');
    } finally {
      setEnviandoDuvida(false);
    }
  }

  async function handleGerarAtividade() {
    setErroAcao('');
    setGerandoAtividade(true);
    setRespostasSelecionadas({});

    try {
      const dados = await gerarAtividadeAula({
        ...contextoAula,
        nivel: 'iniciante',
        quantidade: 3,
      });
      setQuestoes(Array.isArray(dados?.questoes) ? dados.questoes : []);
    } catch (err) {
      setErroAcao(err.message || 'Erro ao gerar atividade para esta aula.');
    } finally {
      setGerandoAtividade(false);
    }
  }

  function handleSelecionarAlternativa(indiceQuestao, indiceAlternativa) {
    setRespostasSelecionadas((prev) => ({
      ...prev,
      [indiceQuestao]: indiceAlternativa,
    }));
  }

  async function handleConcluirAula() {
    if (!aula?.id || !usuario?.id) return;

    setErroAcao('');
    setConcluindo(true);
    try {
      await concluirAula(aula.id, usuario.id);
      setConcluidaLocal(true);
      Alert.alert('Aula concluída!', 'Seu progresso foi salvo e a próxima aula já pode ser liberada.');
      if (onAulaConcluida) {
        onAulaConcluida(aula.id);
      }
    } catch (err) {
      setErroAcao(err.message || 'Não foi possível marcar a aula como concluída.');
    } finally {
      setConcluindo(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onVoltarAulas} style={styles.botaoVoltar}>
          <Text style={styles.botaoVoltarTexto}>← Aulas</Text>
        </TouchableOpacity>
        <Text style={styles.ordemTag}>AULA {aula?.ordem}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.conteudo}>
        {/* Cabeçalho da aula */}
        <View style={styles.bloco}>
          <View style={styles.heroTop}>
            <Text style={styles.cursoLabel}>{curso?.titulo || 'Curso'}</Text>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>
                {concluidaLocal ? 'CONCLUÍDA' : 'EM ANDAMENTO'}
              </Text>
            </View>
          </View>
          <Text style={styles.tituloAula}>{aula?.titulo}</Text>
          {aula?.resumo_tema ? (
            <Text style={styles.resumoTexto}>{aula.resumo_tema}</Text>
          ) : null}
        </View>

        {/* Player de vídeo do YouTube */}
        <VideoPlayerCard videoId={aula?.youtube_video_id} />

        {erroAcao ? <Text style={styles.erroTexto}>{erroAcao}</Text> : null}

        {/* Tutor de IA focado na aula */}
        <View style={styles.bloco}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>IA</Text>
            </View>
            <View style={styles.sectionCopy}>
          <Text style={styles.secaoTitulo}>Tutor de IA da aula</Text>
          <Text style={styles.secaoDescricao}>
            Tire dúvidas focadas apenas no conteúdo desta aula.
          </Text>

            </View>
          </View>
          <TextInput
            style={styles.input}
            placeholder="Ex.: O que significa esse conceito na prática?"
            placeholderTextColor="#71717A"
            value={pergunta}
            onChangeText={setPergunta}
            multiline
            editable={!enviandoDuvida}
          />

          <TouchableOpacity
            style={[styles.botaoSecundarioAcao, enviandoDuvida && styles.desabilitado]}
            onPress={handleEnviarDuvida}
            disabled={enviandoDuvida}
          >
            {enviandoDuvida ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.botaoTexto}>Perguntar ao tutor</Text>
            )}
          </TouchableOpacity>

          {respostaIA ? (
            <View style={styles.caixaResposta}>
              <Text style={styles.caixaLabel}>Resposta do tutor</Text>
              <Text style={styles.caixaTexto}>{respostaIA}</Text>
            </View>
          ) : null}
        </View>

        {/* Atividade prática gerada pela IA */}
        <View style={styles.bloco}>
          <View style={styles.sectionHeading}>
            <View style={styles.sectionIcon}>
              <Text style={styles.sectionIconText}>{'{ }'}</Text>
            </View>
            <View style={styles.sectionCopy}>
          <Text style={styles.secaoTitulo}>Atividade da aula</Text>
          <Text style={styles.secaoDescricao}>
            Gere questões rápidas para testar o que você aprendeu aqui.
          </Text>

            </View>
          </View>
          <TouchableOpacity
            style={[styles.botaoSecundarioAcao, gerandoAtividade && styles.desabilitado]}
            onPress={handleGerarAtividade}
            disabled={gerandoAtividade}
          >
            {gerandoAtividade ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.botaoTexto}>
                {questoes.length > 0 ? 'Gerar novas questões' : 'Gerar atividade'}
              </Text>
            )}
          </TouchableOpacity>

          {questoes.map((questao, qIndex) => {
            const selecionada = respostasSelecionadas[qIndex];
            const respondeu = selecionada !== undefined;
            const acertou = respondeu && selecionada === questao.indiceCorreto;

            return (
              <View key={qIndex} style={styles.questaoCard}>
                <Text style={styles.questaoEnunciado}>
                  {qIndex + 1}. {questao.enunciado}
                </Text>

                {(questao.alternativas || []).map((alt, aIndex) => {
                  const estaSelecionada = selecionada === aIndex;
                  const ehCorreta = aIndex === questao.indiceCorreto;

                  let altStyle = styles.alternativa;
                  if (respondeu && ehCorreta) {
                    altStyle = [styles.alternativa, styles.alternativaCorreta];
                  } else if (respondeu && estaSelecionada && !ehCorreta) {
                    altStyle = [styles.alternativa, styles.alternativaErrada];
                  }

                  return (
                    <TouchableOpacity
                      key={aIndex}
                      style={altStyle}
                      onPress={() => handleSelecionarAlternativa(qIndex, aIndex)}
                    >
                      <Text style={styles.alternativaTexto}>{alt}</Text>
                    </TouchableOpacity>
                  );
                })}

                {respondeu ? (
                  <View style={styles.feedbackBox}>
                    <Text
                      style={[
                        styles.feedbackStatus,
                        acertou ? styles.textoSucesso : styles.erroTexto,
                      ]}
                    >
                      {acertou ? 'Resposta correta!' : 'Não foi dessa vez.'}
                    </Text>
                    {questao.explicacao ? (
                      <Text style={styles.feedbackExplicacao}>{questao.explicacao}</Text>
                    ) : null}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        {/* Conclusão da aula */}
        <View style={styles.bloco}>
          <TouchableOpacity
            style={[
              styles.botaoConcluir,
              concluidaLocal && styles.botaoConcluido,
              concluindo && styles.desabilitado,
            ]}
            onPress={handleConcluirAula}
            disabled={concluindo}
          >
            {concluindo ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.botaoTexto}>
                {concluidaLocal ? 'Aula concluída ✓' : 'Concluir aula'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(30, 41, 59, 0.65)',
  },
  botaoVoltar: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  botaoVoltarTexto: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  ordemTag: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  conteudo: {
    paddingHorizontal: 18,
    paddingTop: 18,
    gap: 14,
    paddingBottom: 28,
  },
  bloco: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 17,
    gap: 12,
  },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  heroBadge: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  heroBadgeText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  cursoLabel: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1.1,
    flex: 1,
  },
  tituloAula: {
    color: '#F8FAFC',
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 31,
    letterSpacing: -0.3,
  },
  resumoTexto: {
    color: '#CBD5E1',
    fontSize: 14,
    lineHeight: 22,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 2,
  },
  sectionCopy: {
    flex: 1,
    gap: 4,
  },
  sectionIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionIconText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  secaoTitulo: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '700',
  },
  secaoDescricao: {
    color: '#94A3B8',
    fontSize: 12,
    lineHeight: 18,
  },
  input: {
    backgroundColor: '#0A0E17',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: '#F8FAFC',
    fontSize: 14,
    minHeight: 78,
    textAlignVertical: 'top',
  },
  botaoSecundarioAcao: {
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
  },
  botaoConcluir: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 13,
    alignItems: 'center',
  },
  botaoConcluido: {
    backgroundColor: '#15803D',
  },
  botaoTexto: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  desabilitado: {
    opacity: 0.65,
  },
  caixaResposta: {
    backgroundColor: '#0A0E17',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 13,
    padding: 12,
    gap: 6,
    marginTop: 4,
  },
  caixaLabel: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  caixaTexto: {
    color: '#E2E8F0',
    fontSize: 14,
    lineHeight: 21,
  },
  questaoCard: {
    backgroundColor: '#0A0E17',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 13,
    padding: 12,
    gap: 8,
    marginTop: 6,
  },
  questaoEnunciado: {
    color: '#F8FAFC',
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
  },
  alternativa: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
  },
  alternativaCorreta: {
    borderColor: '#22C55E',
    backgroundColor: 'rgba(34, 197, 94, 0.14)',
  },
  alternativaErrada: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.14)',
  },
  alternativaTexto: {
    color: '#E2E8F0',
    fontSize: 13,
    lineHeight: 19,
  },
  feedbackBox: {
    marginTop: 4,
    gap: 4,
  },
  feedbackStatus: {
    fontSize: 13,
    fontWeight: '700',
  },
  feedbackExplicacao: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
  },
  textoSucesso: {
    color: '#4ADE80',
  },
  erroTexto: {
    color: '#F87171',
    fontSize: 13,
    lineHeight: 19,
  },
});
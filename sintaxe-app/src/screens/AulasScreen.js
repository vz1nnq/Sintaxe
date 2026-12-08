import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { listarAulasDoCurso } from '../services/cursoService';
import SyntaxLogo from '../components/SyntaxLogo';
import { COLORS } from '../theme';

export default function AulasScreen({
  curso,
  usuario,
  refreshTrigger = 0,
  onVoltarCursos,
  onSelectAula,
}) {
  const [aulas, setAulas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const cursoId = curso?.id;
  const usuarioId = usuario?.id;

  const carregarAulas = useCallback(
    async () => {
      if (!cursoId) return;

      try {
        const dados = await listarAulasDoCurso(cursoId, usuarioId);
        setAulas(Array.isArray(dados?.aulas) ? dados.aulas : []);
        setErro('');
      } catch (err) {
        setErro(err.message || 'Não foi possível carregar as aulas.');
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [cursoId, usuarioId]
  );

  useEffect(() => {
    let cancelled = false;
    listarAulasDoCurso(cursoId, usuarioId)
      .then((dados) => {
        if (!cancelled) {
          setAulas(Array.isArray(dados?.aulas) ? dados.aulas : []);
          setErro('');
        }
      })
      .catch((requestError) => {
        if (!cancelled) {
          setErro(requestError.message || 'Falha ao carregar as aulas.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setCarregando(false);
          setAtualizando(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [cursoId, usuarioId, refreshTrigger]);

  const totalAulas = aulas.length;
  const aulasConcluidas = aulas.filter((aula) => aula.concluida).length;
  const percentual = totalAulas > 0 ? Math.round((aulasConcluidas / totalAulas) * 100) : 0;

  function handlePressAula(aula) {
    if (aula.bloqueada) {
      Alert.alert(
        'Aula bloqueada',
        'Conclua a aula anterior para desbloquear esta etapa da trilha.'
      );
      return;
    }

    if (onSelectAula) {
      onSelectAula(aula);
    }
  }

  function renderAula({ item }) {
    const bloqueada = Boolean(item.bloqueada);
    const concluida = Boolean(item.concluida);

    let badgeTexto = 'Disponível';
    let badgeStyle = styles.badgeDisponivel;
    let badgeTextStyle = styles.badgeDisponivelTexto;

    if (concluida) {
      badgeTexto = 'Concluída';
      badgeStyle = styles.badgeConcluida;
      badgeTextStyle = styles.badgeConcluidaTexto;
    } else if (bloqueada) {
      badgeTexto = 'Bloqueada';
      badgeStyle = styles.badgeBloqueada;
      badgeTextStyle = styles.badgeBloqueadaTexto;
    }

    return (
      <TouchableOpacity
        style={[styles.card, bloqueada && styles.cardBloqueado]}
        onPress={() => handlePressAula(item)}
        activeOpacity={bloqueada ? 1 : 0.8}
      >
        <View style={styles.cardTopo}>
          <Text style={styles.ordemTexto}>AULA {item.ordem}</Text>
          <View style={[styles.badge, badgeStyle]}>
            <Text style={[styles.badgeTexto, badgeTextStyle]}>{badgeTexto}</Text>
          </View>
        </View>

        <Text style={[styles.aulaTitulo, bloqueada && styles.textoApagado]}>
          {item.titulo}
        </Text>

        {item.resumo_tema ? (
          <Text
            style={[styles.aulaResumo, bloqueada && styles.textoApagado]}
            numberOfLines={2}
          >
            {item.resumo_tema}
          </Text>
        ) : null}

        <Text style={[styles.acaoTexto, bloqueada && styles.textoApagado]}>
          {bloqueada
            ? 'Conclua a aula anterior para liberar'
            : concluida
              ? 'Revisar aula →'
              : 'Iniciar aula →'}
        </Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onVoltarCursos} style={styles.botaoVoltar}>
          <Text style={styles.botaoVoltarTexto}>← Cursos</Text>
        </TouchableOpacity>
        <SyntaxLogo compact />
      </View>

      <View style={styles.cursoHeader}>
        <Text style={styles.cursoTitulo}>{curso?.titulo || 'Curso'}</Text>
        {curso?.descricao ? (
          <Text style={styles.cursoDescricao}>{curso.descricao}</Text>
        ) : null}

        <View style={styles.progressoBox}>
          <View style={styles.progressoInfo}>
            <Text style={styles.progressoTexto}>
              Progresso: {aulasConcluidas} de {totalAulas} aulas
            </Text>
            <Text style={styles.progressoPercentual}>{percentual}%</Text>
          </View>
          <View style={styles.barraFundo}>
            <View style={[styles.barraPreenchida, { width: `${percentual}%` }]} />
          </View>
        </View>
      </View>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.textoSecundario}>Carregando aulas...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Text style={styles.erroTexto}>{erro}</Text>
          <TouchableOpacity
            style={styles.botaoTentarNovamente}
            onPress={() => {
              setErro('');
              setCarregando(true);
              carregarAulas();
            }}
          >
            <Text style={styles.botaoTentarNovamenteTexto}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={aulas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderAula}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => {
                setErro('');
                setAtualizando(true);
                carregarAulas();
              }}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centro}>
              <Text style={styles.textoSecundario}>
                Nenhuma aula cadastrada neste curso ainda.
              </Text>
            </View>
          }
        />
      )}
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
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },
  botaoVoltar: {
    paddingVertical: 4,
    paddingRight: 8,
  },
  botaoVoltarTexto: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  marca: {
  },
  cursoHeader: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    gap: 8,
  },
  cursoTitulo: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '700',
  },
  cursoDescricao: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  progressoBox: {
    marginTop: 6,
    gap: 6,
  },
  progressoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressoTexto: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '500',
  },
  progressoPercentual: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  barraFundo: {
    height: 8,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barraPreenchida: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  lista: {
    padding: 20,
    gap: 12,
  },
  card: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardBloqueado: {
    backgroundColor: '#0B1220',
    borderColor: '#1E293B',
    opacity: 0.72,
  },
  cardTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  ordemTexto: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeDisponivel: {
    backgroundColor: COLORS.primarySoft,
  },
  badgeDisponivelTexto: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  badgeConcluida: {
    backgroundColor: 'rgba(34, 197, 94, 0.15)',
  },
  badgeConcluidaTexto: {
    color: '#4ADE80',
    fontSize: 12,
    fontWeight: '600',
  },
  badgeBloqueada: {
    backgroundColor: 'rgba(161, 161, 170, 0.14)',
  },
  badgeBloqueadaTexto: {
    color: '#A1A1AA',
    fontSize: 12,
    fontWeight: '600',
  },
  aulaTitulo: {
    color: '#F8FAFC',
    fontSize: 17,
    fontWeight: '700',
  },
  aulaResumo: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  acaoTexto: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  textoApagado: {
    color: '#64748B',
  },
  centro: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  textoSecundario: {
    color: '#94A3B8',
    fontSize: 14,
    textAlign: 'center',
  },
  erroTexto: {
    color: '#F87171',
    fontSize: 14,
    textAlign: 'center',
  },
  botaoTentarNovamente: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  botaoTentarNovamenteTexto: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});
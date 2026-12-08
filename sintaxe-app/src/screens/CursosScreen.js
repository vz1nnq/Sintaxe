import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { listarAulasDoCurso, listarCursos } from '../services/cursoService';
import SyntaxLogo from '../components/SyntaxLogo';
import { COLORS } from '../theme';

export default function CursosScreen({ usuario, onSelectCurso, onLogout }) {
  const [cursos, setCursos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [progressoCursos, setProgressoCursos] = useState({});

  const carregarCursos = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setAtualizando(true);
    } else {
      setCarregando(true);
    }
    setErro('');

    try {
      const dados = await listarCursos();
      const lista = Array.isArray(dados?.cursos) ? dados.cursos : [];
      setProgressoCursos(
        Object.fromEntries(lista.map((curso) => [curso.id, { status: 'loading' }]))
      );
      setCursos(lista);
    } catch (err) {
      setErro(err.message || 'Não foi possível carregar os cursos.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function carregarCursosIniciais() {
      try {
        const dados = await listarCursos();
        const lista = Array.isArray(dados?.cursos) ? dados.cursos : [];
        if (!cancelled) {
          setProgressoCursos(
            Object.fromEntries(lista.map((curso) => [curso.id, { status: 'loading' }]))
          );
          setCursos(lista);
        }
      } catch (requestError) {
        if (!cancelled) {
          setErro(requestError.message || 'Não foi possível carregar os cursos.');
        }
      } finally {
        if (!cancelled) {
          setCarregando(false);
        }
      }
    }

    carregarCursosIniciais();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    const pendentes = cursos.map((curso) => curso);
    async function carregarProgresso() {
      while (pendentes.length > 0) {
        const curso = pendentes.shift();
        if (!curso) return;

        try {
          const dados = await listarAulasDoCurso(curso.id, usuario?.id);
          const aulas = Array.isArray(dados?.aulas) ? dados.aulas : [];
          const concluidas = aulas.filter((aula) => aula.concluida).length;
          const percentual = aulas.length > 0 ? Math.round((concluidas / aulas.length) * 100) : 0;
          if (!cancelled) {
            setProgressoCursos((atuais) => ({
              ...atuais,
              [curso.id]: { status: 'ready', concluidas, total: aulas.length, percentual },
            }));
          }
        } catch {
          if (!cancelled) {
            setProgressoCursos((atuais) => ({
              ...atuais,
              [curso.id]: { status: 'error' },
            }));
          }
        }
      }
    }

    Promise.all(
      Array.from({ length: Math.min(3, cursos.length) }, () => carregarProgresso())
    );

    return () => {
      cancelled = true;
    };
  }, [cursos, usuario?.id]);

  function renderCurso({ item }) {
    const progresso = progressoCursos[item.id];
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => onSelectCurso && onSelectCurso(item)}
        activeOpacity={0.8}
      >
        <Text style={styles.cardTag}>TRILHA</Text>
        <Text style={styles.cardTitulo}>{item.titulo}</Text>
        {progresso?.status === 'ready' ? (
          <View style={styles.progressoBox}>
            <View style={styles.progressoInfo}>
              <Text style={styles.progressoTexto}>
                {progresso.concluidas} de {progresso.total} aulas
              </Text>
              <Text style={styles.progressoPercentual}>{progresso.percentual}%</Text>
            </View>
            <View style={styles.barraFundo}>
              <View style={[styles.barraPreenchida, { width: `${progresso.percentual}%` }]} />
            </View>
          </View>
        ) : null}
        {(!progresso || progresso.status === 'loading') ? (
          <Text style={styles.progressoPendente}>Carregando progresso...</Text>
        ) : null}
        {progresso?.status === 'error' ? (
          <Text style={styles.progressoPendente}>Progresso indisponível no momento</Text>
        ) : null}
        {item.descricao ? (
          <Text style={styles.cardDescricao} numberOfLines={3}>
            {item.descricao}
          </Text>
        ) : null}
        <Text style={styles.cardAcao}>Ver aulas →</Text>
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <View>
          <SyntaxLogo compact />
          <Text style={styles.boasVindas}>
            Olá, {usuario?.nome ? usuario.nome.split(' ')[0] : 'estudante'}
          </Text>
        </View>

        {onLogout ? (
          <TouchableOpacity style={styles.botaoSair} onPress={onLogout}>
            <Text style={styles.botaoSairTexto}>Sair</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.secaoTitulo}>Cursos disponíveis</Text>

      {carregando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.textoSecundario}>Carregando cursos...</Text>
        </View>
      ) : erro ? (
        <View style={styles.centro}>
          <Text style={styles.erroTexto}>{erro}</Text>
          <TouchableOpacity
            style={styles.botaoTentarNovamente}
            onPress={() => carregarCursos(false)}
          >
            <Text style={styles.botaoTentarNovamenteTexto}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={cursos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderCurso}
          contentContainerStyle={styles.lista}
          refreshControl={
            <RefreshControl
              refreshing={atualizando}
              onRefresh={() => carregarCursos(true)}
              tintColor={COLORS.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.centro}>
              <Text style={styles.textoSecundario}>
                Nenhum curso cadastrado ainda.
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
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  boasVindas: {
    color: '#F8FAFC',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 2,
  },
  botaoSair: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  botaoSairTexto: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '500',
  },
  secaoTitulo: {
    color: '#94A3B8',
    fontSize: 14,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 20,
    marginTop: 18,
    marginBottom: 10,
  },
  lista: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 14,
  },
  card: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardTag: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  cardTitulo: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
  },
  cardDescricao: {
    color: '#94A3B8',
    fontSize: 14,
    lineHeight: 20,
  },
  cardAcao: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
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
  progressoBox: {
    gap: 7,
    marginTop: 4,
  },
  progressoInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressoTexto: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
  },
  progressoPercentual: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  barraFundo: {
    height: 6,
    backgroundColor: '#1E293B',
    borderRadius: 999,
    overflow: 'hidden',
  },
  barraPreenchida: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 999,
  },
  progressoPendente: {
    color: '#64748B',
    fontSize: 11,
  },
});
import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import BottomNavBar from './src/components/BottomNavBar';
import MatrixBackground from './src/components/MatrixBackground';
import AulasScreen from './src/screens/AulasScreen';
import AulaDetalheScreen from './src/screens/AulaDetalheScreen';
import CursosScreen from './src/screens/CursosScreen';
import InicioScreen from './src/screens/InicioScreen';
import LoginScreen from './src/screens/LoginScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import TutorScreen from './src/screens/TutorScreen';

export default function App() {
  const [usuario, setUsuario] = useState(null);
  const [fotoPerfilUri, setFotoPerfilUri] = useState(null);
  const [activeTab, setActiveTab] = useState('inicio');
  const [cursoSelecionado, setCursoSelecionado] = useState(null);
  const [aulaSelecionada, setAulaSelecionada] = useState(null);
  const [refreshAulas, setRefreshAulas] = useState(0);
  const [aulasConcluidas, setAulasConcluidas] = useState([]);

  function handleAuthSuccess(dadosUsuario) {
    setUsuario(dadosUsuario);
    setActiveTab('inicio');
    setCursoSelecionado(null);
    setAulaSelecionada(null);
    setAulasConcluidas([]);
  }

  function handleLogout() {
    setUsuario(null);
    setFotoPerfilUri(null);
    setAulasConcluidas([]);
    setActiveTab('inicio');
    setCursoSelecionado(null);
    setAulaSelecionada(null);
  }

  function handleSelectTab(tabKey) {
    setActiveTab(tabKey);
    setAulaSelecionada(null);
  }

  function handleSelectCurso(curso) {
    setCursoSelecionado(curso);
    setAulaSelecionada(null);
    setActiveTab('cursos');
  }

  function handleVoltarCursos() {
    setCursoSelecionado(null);
    setAulaSelecionada(null);
  }

  function handleSelectAula(aula) {
    setAulaSelecionada(aula);
  }

  function handleVoltarAulas() {
    setAulaSelecionada(null);
  }

  function handleAulaConcluida(aulaId) {
    setRefreshAulas((prev) => prev + 1);
    setAulasConcluidas((prev) => (prev.includes(aulaId) ? prev : [...prev, aulaId]));
    setAulaSelecionada((prev) => (prev ? { ...prev, concluida: true } : null));
  }

  function renderConteudoPrincipal() {
    if (activeTab === 'inicio') {
      return (
        <InicioScreen
          usuario={usuario}
          cursoSelecionado={cursoSelecionado}
          aulasConcluidas={aulasConcluidas.length}
          onIrParaCursos={() => setActiveTab('cursos')}
          onIrParaTutor={() => setActiveTab('tutor')}
          onContinuar={() => {
            setAulaSelecionada(null);
            setActiveTab('cursos');
          }}
        />
      );
    }

    if (activeTab === 'tutor') {
      return <TutorScreen />;
    }

    if (activeTab === 'perfil') {
      return (
        <PerfilScreen
          usuario={usuario}
          fotoUri={fotoPerfilUri}
          aulasConcluidas={aulasConcluidas.length}
          onAlterarFoto={setFotoPerfilUri}
          onRemoverFoto={() => setFotoPerfilUri(null)}
          onLogout={handleLogout}
        />
      );
    }

    if (aulaSelecionada && cursoSelecionado) {
      return (
        <AulaDetalheScreen
          aula={aulaSelecionada}
          curso={cursoSelecionado}
          usuario={usuario}
          onVoltarAulas={handleVoltarAulas}
          onAulaConcluida={handleAulaConcluida}
        />
      );
    }

    if (cursoSelecionado) {
      return (
        <AulasScreen
          curso={cursoSelecionado}
          usuario={usuario}
          refreshTrigger={refreshAulas}
          onVoltarCursos={handleVoltarCursos}
          onSelectAula={handleSelectAula}
        />
      );
    }

    return <CursosScreen usuario={usuario} onSelectCurso={handleSelectCurso} />;
  }

  if (!usuario) {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />
        <MatrixBackground />
        <LoginScreen onAuthSuccess={handleAuthSuccess} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <MatrixBackground />
      <View style={styles.content}>{renderConteudoPrincipal()}</View>
      <BottomNavBar activeTab={activeTab} onSelectTab={handleSelectTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#05080F',
  },
  content: {
    flex: 1,
  },
});

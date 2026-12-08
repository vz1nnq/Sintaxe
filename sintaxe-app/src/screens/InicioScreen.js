import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import SyntaxLogo from '../components/SyntaxLogo';
import { COLORS } from '../theme';

export default function InicioScreen({
  usuario,
  cursoSelecionado,
  aulasConcluidas,
  onIrParaCursos,
  onIrParaTutor,
  onContinuar,
}) {
  const nome = usuario?.nome?.trim().split(/\s+/)[0] || 'Estudante';

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.top}>
        <SyntaxLogo />
        <Text style={styles.eyebrow}>SEU ESPAÇO DE APRENDIZADO</Text>
        <Text style={styles.title}>Olá, {nome}.</Text>
        <Text style={styles.subtitle}>Uma linha de código de cada vez.</Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{cursoSelecionado ? '01' : '00'}</Text>
          <Text style={styles.statLabel}>trilha ativa</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{String(aulasConcluidas).padStart(2, '0')}</Text>
          <Text style={styles.statLabel}>aulas concluídas nesta sessão</Text>
        </View>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Continue aprendendo</Text>
        <Text style={styles.sectionHint}>SUA PRÓXIMA ETAPA</Text>
      </View>

      <View style={styles.courseCard}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTag}>{cursoSelecionado ? 'EM ANDAMENTO' : 'COMECE AGORA'}</Text>
          <Text style={styles.codeIcon}>{'{ }'}</Text>
        </View>
        <Text style={styles.courseTitle}>
          {cursoSelecionado?.titulo || 'Encontre sua próxima trilha'}
        </Text>
        <Text style={styles.cardDescription}>
          {cursoSelecionado
            ? 'Retome de onde parou e avance para a próxima aula.'
            : 'Explore cursos gratuitos e aprenda no seu ritmo.'}
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={cursoSelecionado ? onContinuar : onIrParaCursos}>
          <Text style={styles.primaryButtonText}>
            {cursoSelecionado ? 'Continuar aprendendo  →' : 'Explorar cursos  →'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Atalho para o Tutor IA</Text>
      </View>
      <TouchableOpacity style={styles.tutorCard} onPress={onIrParaTutor} activeOpacity={0.85}>
        <View style={styles.tutorIcon}>
          <Text style={styles.tutorIconText}>✦</Text>
        </View>
        <View style={styles.tutorCopy}>
          <Text style={styles.tutorTitle}>Aprenda com ajuda</Text>
          <Text style={styles.cardDescription}>Tire dúvidas, explore conceitos e pratique.</Text>
        </View>
        <Text style={styles.chevron}>›</Text>
      </TouchableOpacity>
      <Text style={styles.note}>Cursos gratuitos • Aprendizado no seu ritmo</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 22,
    paddingTop: 16,
    paddingBottom: 32,
  },
  top: {
    paddingTop: 8,
    paddingBottom: 23,
    gap: 10,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 17,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 15,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
    gap: 5,
  },
  statValue: {
    color: '#F8FAFC',
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    color: '#94A3B8',
    fontSize: 12,
  },
  sectionHeading: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#F1F5F9',
    fontSize: 18,
    fontWeight: '700',
  },
  sectionHint: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 6,
  },
  courseCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 20,
    padding: 19,
    marginBottom: 27,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 21,
  },
  cardTag: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  codeIcon: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontSize: 17,
    fontWeight: '700',
  },
  courseTitle: {
    color: '#F8FAFC',
    fontSize: 21,
    fontWeight: '700',
    marginBottom: 8,
  },
  cardDescription: {
    color: '#94A3B8',
    fontSize: 13,
    lineHeight: 19,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    alignItems: 'center',
    paddingVertical: 13,
    marginTop: 18,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  tutorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 16,
    padding: 15,
    gap: 13,
  },
  tutorIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tutorIconText: {
    color: COLORS.primary,
    fontSize: 22,
  },
  tutorCopy: {
    flex: 1,
    gap: 4,
  },
  tutorTitle: {
    color: '#F1F5F9',
    fontSize: 14,
    fontWeight: '700',
  },
  chevron: {
    color: COLORS.primary,
    fontSize: 25,
  },
  note: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 24,
  },
});

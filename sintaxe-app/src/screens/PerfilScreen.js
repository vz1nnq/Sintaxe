import React from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import SyntaxLogo from '../components/SyntaxLogo';
import { COLORS } from '../theme';

export default function PerfilScreen({
  usuario,
  fotoUri,
  aulasConcluidas,
  onAlterarFoto,
  onRemoverFoto,
  onLogout,
}) {
  async function escolherFoto() {
    const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissao.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria para escolher uma foto de perfil.');
      return;
    }

    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!resultado.canceled && resultado.assets?.[0]?.uri) {
      onAlterarFoto(resultado.assets[0].uri);
    }
  }

  const nome = usuario?.nome || 'Aluno Sintaxe';
  const iniciais = (usuario?.nome || usuario?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <SyntaxLogo />
      <Text style={styles.eyebrow}>SUA CONTA</Text>
      <Text style={styles.title}>Perfil</Text>

      <View style={styles.profileCard}>
        {fotoUri ? (
          <Image source={{ uri: fotoUri }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}><Text style={styles.initial}>{iniciais}</Text></View>
        )}
        <Text style={styles.name}>{nome}</Text>
        {usuario?.email ? <Text style={styles.email}>{usuario.email}</Text> : null}
        {usuario?.id ? <Text style={styles.userId}>ID do usuário #{usuario.id}</Text> : null}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.photoButton} onPress={escolherFoto}>
            <Text style={styles.photoButtonText}>{fotoUri ? 'Trocar foto' : 'Adicionar foto'}</Text>
          </TouchableOpacity>
          {fotoUri ? (
            <TouchableOpacity style={styles.removeButton} onPress={onRemoverFoto}>
              <Text style={styles.removeButtonText}>Remover foto</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <Text style={styles.sectionTitle}>Sua jornada</Text>
      <View style={styles.statsCard}>
        <View style={styles.statRow}>
          <View style={styles.statIcon}><Text style={styles.statIconText}>✓</Text></View>
          <View style={styles.statCopy}>
            <Text style={styles.statLabel}>Aulas concluídas</Text>
            <Text style={styles.statHint}>Registradas nesta sessão</Text>
          </View>
          <Text style={styles.statValue}>{aulasConcluidas}</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statRow}>
          <View style={styles.statIcon}><Text style={styles.statIconText}>{'<>'}</Text></View>
          <View style={styles.statCopy}>
            <Text style={styles.statLabel}>Aprendizado</Text>
            <Text style={styles.statHint}>No seu ritmo, um passo de cada vez</Text>
          </View>
        </View>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutText}>Sair da conta</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 22,
    paddingTop: 20,
    paddingBottom: 32,
  },
  eyebrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 24,
  },
  title: {
    color: '#F8FAFC',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 5,
    marginBottom: 21,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 20,
    padding: 21,
  },
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2,
    borderColor: COLORS.primary,
    marginBottom: 13,
  },
  avatarFallback: {
    width: 82,
    height: 82,
    borderRadius: 41,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },
  initial: {
    color: '#F8FAFC',
    fontSize: 30,
    fontWeight: '800',
  },
  name: {
    color: '#F8FAFC',
    fontSize: 19,
    fontWeight: '700',
  },
  email: {
    color: '#94A3B8',
    fontSize: 13,
    marginTop: 5,
  },
  userId: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 7,
  },
  actions: {
    width: '100%',
    gap: 9,
    marginTop: 17,
  },
  photoButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 11,
    paddingVertical: 11,
  },
  photoButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  removeButton: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  removeButtonText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  sectionTitle: {
    color: '#F1F5F9',
    fontSize: 17,
    fontWeight: '700',
    marginTop: 26,
    marginBottom: 12,
  },
  statsCard: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 17,
    paddingHorizontal: 15,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconText: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontWeight: '800',
  },
  statCopy: {
    flex: 1,
    gap: 3,
  },
  statLabel: {
    color: '#E2E8F0',
    fontSize: 13,
    fontWeight: '600',
  },
  statHint: {
    color: '#64748B',
    fontSize: 10,
  },
  statValue: {
    color: COLORS.primary,
    fontSize: 19,
    fontWeight: '800',
  },
  divider: {
    height: 1,
    backgroundColor: '#1E293B',
  },
  logoutButton: {
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#7F1D1D',
    backgroundColor: 'rgba(127, 29, 29, 0.18)',
    borderRadius: 13,
    paddingVertical: 13,
    marginTop: 25,
  },
  logoutText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
  },
});

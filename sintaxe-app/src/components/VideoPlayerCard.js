import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';
import { COLORS } from '../theme';

function getVideoId(value) {
  if (typeof value !== 'string') return '';
  const input = value.trim();
  const idPattern = /^[\w-]{11}$/;
  if (idPattern.test(input)) return input;

  try {
    const url = new URL(input.includes('://') ? input : `https://${input}`);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    let id = '';

    if (host === 'youtu.be') {
      id = url.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      id =
        url.searchParams.get('v') ||
        url.pathname.match(/\/(?:embed|shorts|live)\/([^/]+)/i)?.[1] ||
        '';
    }

    return idPattern.test(id) ? id : '';
  } catch {
    return '';
  }
}

export default function VideoPlayerCard({ videoId }) {
  const [playing, setPlaying] = useState(false);
  const [playerReady, setPlayerReady] = useState(false);
  const [erroPlayer, setErroPlayer] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const { width } = useWindowDimensions();

  const cleanId = getVideoId(videoId);
  const watchUrl = cleanId ? `https://www.youtube.com/watch?v=${cleanId}` : null;
  const playerHeight = Math.max(160, Math.round(((width - 72) * 9) / 16));
  const playerBaseUrl =
    Platform.OS === 'ios'
      ? 'https://lonelycpp.github.io'
      : 'https://www.youtube.com';

  const onStateChange = useCallback((state) => {
    if (state === 'ended') setPlaying(false);
  }, []);

  const handlePlayerError = useCallback(() => {
    setErroPlayer('O YouTube não permitiu carregar este vídeo no player incorporado.');
  }, []);

  const handleWebViewError = useCallback((event) => {
    const statusCode = event?.nativeEvent?.statusCode;
    setErroPlayer(
      statusCode
        ? `Falha ao carregar o player (HTTP ${statusCode}).`
        : 'Falha de conexão ao carregar o player do YouTube.'
    );
  }, []);

  useEffect(() => {
    if (!cleanId || playerReady || erroPlayer) return undefined;
    const timeout = setTimeout(() => {
      setErroPlayer('O player demorou para responder. Verifique a conexão ou abra no YouTube.');
    }, 15000);
    return () => clearTimeout(timeout);
  }, [cleanId, erroPlayer, playerReady, tentativa]);

  async function handleAbrirNoYouTube() {
    if (!watchUrl) return;
    try {
      await Linking.openURL(watchUrl);
    } catch {
      Alert.alert('Não foi possível abrir o YouTube', 'Tente novamente ou verifique a conexão.');
    }
  }

  function tentarNovamente() {
    setErroPlayer('');
    setPlayerReady(false);
    setPlaying(false);
    setTentativa((atual) => atual + 1);
  }

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.label}>AULA EM VÍDEO</Text>
          <Text style={styles.heading}>Assista e acompanhe o conteúdo</Text>
        </View>
        {watchUrl ? (
          <TouchableOpacity onPress={handleAbrirNoYouTube} accessibilityRole="link">
            <Text style={styles.linkExterno}>Abrir ↗</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {!cleanId || erroPlayer ? (
        <View style={styles.fallbackBox}>
          <Text style={styles.fallbackMark}>{'</>'}</Text>
          <Text style={styles.fallbackTexto}>
            {!cleanId
              ? 'O vídeo desta aula não tem um ID ou link válido cadastrado.'
              : erroPlayer}
          </Text>
          {watchUrl ? (
            <View style={styles.fallbackActions}>
              <TouchableOpacity style={styles.botaoExterno} onPress={handleAbrirNoYouTube}>
                <Text style={styles.botaoExternoTexto}>Assistir no YouTube</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.botaoTentar} onPress={tentarNovamente}>
                <Text style={styles.botaoTentarTexto}>Tentar novamente</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={[styles.playerWrapper, { height: playerHeight }]}>
          <YoutubePlayer
            key={`${cleanId}-${tentativa}`}
            height={playerHeight}
            play={playing}
            videoId={cleanId}
            useLocalHTML
            baseUrlOverride={playerBaseUrl}
            onReady={() => setPlayerReady(true)}
            onChangeState={onStateChange}
            onError={handlePlayerError}
            webViewProps={{
              javaScriptEnabled: true,
              domStorageEnabled: true,
              onError: handleWebViewError,
              onHttpError: handleWebViewError,
            }}
          />
          {!playerReady ? (
            <View style={styles.loadingOverlay}>
              <ActivityIndicator size="small" color={COLORS.primary} />
              <Text style={styles.loadingText}>Conectando ao YouTube...</Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#0F172A',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 18,
    padding: 15,
    gap: 13,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 4,
  },
  heading: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
  },
  linkExterno: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  playerWrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#05080F',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: 'rgba(5, 8, 15, 0.86)',
  },
  loadingText: {
    color: '#94A3B8',
    fontSize: 12,
  },
  fallbackBox: {
    minHeight: 180,
    backgroundColor: '#05080F',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    gap: 11,
  },
  fallbackMark: {
    color: COLORS.primary,
    fontFamily: 'monospace',
    fontSize: 25,
    fontWeight: '800',
  },
  fallbackTexto: {
    color: '#94A3B8',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  fallbackActions: {
    width: '100%',
    gap: 8,
    marginTop: 4,
  },
  botaoExterno: {
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  botaoExternoTexto: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 13,
  },
  botaoTentar: {
    alignItems: 'center',
    paddingVertical: 9,
  },
  botaoTentarTexto: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
});

import { Image, View, type ImageStyle, type StyleProp } from 'react-native';
import { absoluteUrl, authHeaders } from '../lib/api';

/** Property photos are served behind the API token, so the request must carry it. */
export function AuthImage({ url, style }: { url: string | null; style?: StyleProp<ImageStyle> }) {
  if (!url) {
    return <View style={[{ backgroundColor: '#E2E8F0' }, style as object]} />;
  }
  return <Image source={{ uri: absoluteUrl(url), headers: authHeaders() }} style={style} resizeMode="cover" />;
}

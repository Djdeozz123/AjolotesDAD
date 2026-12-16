# Sin ofuscación por ahora (minifyEnabled false). El puente de guardado
# se llama desde JavaScript, así que si algún día se activa R8:
-keepclassmembers class com.djdeozz.ajolotes.MainActivity$SaveBridge {
    public *;
}

import streamlit as st
import google.generativeai as genai

# Configuración de la página
st.set_page_config(page_title="Mi IA con Gemini", page_icon="🤖")
st.title("🤖 Mi Aplicación de IA")

# Configura tu API Key (Lo ideal es usar secretos, pero para probar puedes ponerla aquí)
api_key = st.sidebar.text_input("Introduce tu Gemini API Key", type="password")

if api_key:
    genai.configure(api_key=api_key)
    model = genai.GenerativeModel('gemini-1.5-flash')

    user_input = st.text_input("¿En qué puedo ayudarte?")

    if st.button("Enviar"):
        response = model.generate_content(user_input)
        st.write("### Respuesta:")
        st.write(response.text)
else:
    st.warning("Por favor, introduce tu API Key en la barra lateral para comenzar.")

from rest_framework import serializers
from .models import Cliente, Produto, Venda, ItemVenda

# Serializer de Produto com as validações
class ProdutoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produto
        fields = ['id', 'nome', 'categoria', 'preco', 'quantidade']

    def validate_nome(self, value):
        if not value:
            raise serializers.ValidationError("Nome do produto não pode ser vazio.")
        return value

    def validate_preco(self, value):
        if value <= 0:
            raise serializers.ValidationError("Preço deve ser um valor maior que zero.")
        return value

    def validate_quantidade(self, value):
        if value < 0:
            raise serializers.ValidationError("Quantidade deve ser um número inteiro maior ou igual a zero.")
        return value

# Serializer de Cliente com as validações
class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = ['id', 'nome', 'telefone', 'email']

    def validate_email(self, value):
        if '@' not in value or '.' not in value:
            raise serializers.ValidationError("O campo de e-mail deve conter '@' e '.' para ser considerado válido.")
        return value
    
class ItemVendaSerializer(serializers.ModelSerializer):
    produto_nome = serializers.CharField(source='produto.nome', read_only=True)
    class Meta:
        model = ItemVenda
        fields = ['produto_nome', 'quantidade', 'preco_unitario']

class VendaSerializer(serializers.ModelSerializer):
    cliente_nome = serializers.CharField(source='cliente.nome', read_only=True)
    itens = ItemVendaSerializer(many=True, read_only=True)
    
    class Meta:
        model = Venda
        fields = ['id', 'cliente_nome', 'data_venda', 'valor_total', 'itens']
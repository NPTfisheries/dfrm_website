from rest_framework import serializers
from common.serializers import MetaModelSerializer
from rest_framework_gis.serializers import GeoFeatureModelSerializer
from location.models import Location


class LocationSerializer(MetaModelSerializer, GeoFeatureModelSerializer):
    projects = serializers.SerializerMethodField()

    class Meta:
        model = Location
        fields = ['id', 'name', 'description', 'geometry', 'projects']
        geo_field = 'geometry'

    def get_projects(self, obj):
        return list(obj.projects.values('id', 'name'))

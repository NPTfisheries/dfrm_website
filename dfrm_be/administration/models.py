from django.contrib.gis.db import models
from common.models import MetaModel, BaseModel, ObjectLookUp
from account.models import User
from files.models import Image
from location.models import Location
from phonenumber_field.modelfields import PhoneNumberField

# abstract classes
class BaseAdminModel(BaseModel):
    class Meta:
        abstract = True
    manager = models.ForeignKey(User, on_delete=models.PROTECT, related_name="%(class)s_manager")  # is PROTECT correct?
    deputy = models.ForeignKey(User, null = True, blank = True, on_delete=models.SET_NULL, related_name="%(class)s_deputy")
    assistant = models.ForeignKey(User, null = True, blank=True, on_delete=models.SET_NULL, related_name="%(class)s_assist")
    staff = models.ManyToManyField(User, blank=True,  related_name="%(class)s_staff")

class ImageFieldsModel(models.Model):
    class Meta:
        abstract = True
    img_banner = models.ForeignKey(Image, default = 1, on_delete=models.SET_DEFAULT, related_name="%(class)s_banner")
    img_card = models.ForeignKey(Image, default = 2, on_delete=models.SET_DEFAULT, related_name="%(class)s_card")

# model classes
class Department(BaseAdminModel, ImageFieldsModel):
    pass
    
class Division(BaseAdminModel, ImageFieldsModel):
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="%(class)s_department")

class Project(BaseModel, ImageFieldsModel):
    department = models.ForeignKey(Department, on_delete=models.PROTECT, related_name="%(class)s_department")
    project_leader = models.ManyToManyField(User, related_name="%(class)s_projct_leads")
    locations = models.ManyToManyField(Location, blank=True, related_name="projects")
    cdms_project_id = models.CharField("CDMS Project ID", max_length=10, null=True, blank=True, unique=True)

    def clean(self):
        super().clean()
        if self.cdms_project_id is not None:
            self.cdms_project_id = self.cdms_project_id.strip() or None

    def save(self, *args, **kwargs):
        if self.cdms_project_id is not None:
            self.cdms_project_id = self.cdms_project_id.strip() or None
        super().save(*args, **kwargs)

class Task(MetaModel, ImageFieldsModel):  
    name = models.CharField(max_length=300)
    description = models.TextField()
    task_type = models.ForeignKey(ObjectLookUp, null=True, on_delete=models.PROTECT, limit_choices_to={'object_type': 'Task'}, related_name="%(class)s_object_lookups")
    division = models.ForeignKey(Division, on_delete=models.PROTECT, related_name="%(class)s_division")
    project = models.ForeignKey(Project, on_delete=models.PROTECT, related_name="%(class)s_project")
    supervisor = models.ForeignKey(User, on_delete=models.PROTECT, related_name="%(class)s_supervisor")
    sort_order = models.IntegerField(default=1)
    editors = models.ManyToManyField(User, blank=True, related_name="%(class)s_editors")
    allowed_access = models.CharField(default='Staff', choices=(('Public', 'Public'), ('Staff', 'Staff'), ('Editors', 'Editors')))

    def __str__(self):
        return self.name;

class Facility(BaseAdminModel, ImageFieldsModel):
    facility_type = models.ForeignKey(ObjectLookUp, on_delete=models.PROTECT, limit_choices_to={'object_type': 'Facility'}, related_name="%(class)s_object_lookups")
    phone_number = PhoneNumberField(blank = True)
    street_address = models.CharField("Street Address", max_length=100)
    mailing_address = models.CharField("Mailing Address", null = True, blank = True, max_length=100)
    city = models.CharField("City", max_length=50)
    state = models.CharField("State", max_length=50)
    zipcode = models.CharField("Zip Code", max_length=5)
    location = models.ForeignKey(Location, on_delete=models.PROTECT)

    
    class Meta:
        verbose_name = 'Facility'
        verbose_name_plural = 'Facilities'